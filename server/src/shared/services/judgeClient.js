const http = require('node:http');
const https = require('node:https');
const crypto = require('node:crypto');
const ApiError = require('../utils/ApiError');

const DEFAULT_BASE_URL = 'http://localhost:2358';
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024; // 2 MiB cap

let cachedAgentKey = null;
let cachedAgent = null;

/**
 * Normalizes PEM material from environment variables (supports literal newlines or escaped `\n`).
 */
const normalizePem = (raw, label) => {
  if (raw === undefined || raw === null || String(raw).trim() === '') return null;
  const pem = String(raw).replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\r\n/g, '\n').trim();
  if (!/^-----BEGIN [A-Z0-9 ]+-----[\s\S]+-----END [A-Z0-9 ]+-----$/.test(pem)) {
    throw new ApiError(500, `Malformed PEM format in ${label}.`);
  }
  return `${pem}\n`;
};

const normalizeBaseUrl = (raw) => {
  const trimmed = String(raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ApiError(500, 'Invalid Judge0 URL format.');
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new ApiError(500, 'Judge0 URL must use http or https.');
  }
  return parsed.origin;
};

/**
 * Resolves and validates Judge0 connection & mTLS configuration from environment variables.
 * Rejects conflicting legacy vs new variables and partial/malformed mTLS material.
 */
const resolveJudge0Config = () => {
  const newUrl = process.env.JUDGE0_URL ? normalizeBaseUrl(process.env.JUDGE0_URL) : '';
  const legacyUrl = process.env.JUDGE0_API_URL ? normalizeBaseUrl(process.env.JUDGE0_API_URL) : '';

  if (newUrl && legacyUrl && newUrl !== legacyUrl) {
    throw new ApiError(500, 'Conflicting Judge0 URL configuration: JUDGE0_URL and JUDGE0_API_URL differ.');
  }
  const baseUrl = newUrl || legacyUrl || DEFAULT_BASE_URL;

  const newToken = process.env.JUDGE0_AUTH_TOKEN !== undefined ? String(process.env.JUDGE0_AUTH_TOKEN).trim() : '';
  const legacyToken = process.env.JUDGE0_API_KEY !== undefined ? String(process.env.JUDGE0_API_KEY).trim() : '';

  if (newToken && legacyToken && newToken !== legacyToken) {
    throw new ApiError(500, 'Conflicting Judge0 auth token configuration: JUDGE0_AUTH_TOKEN and JUDGE0_API_KEY differ.');
  }
  const authToken = newToken || legacyToken || '';

  const caCert = normalizePem(process.env.JUDGE0_CA_CERT, 'JUDGE0_CA_CERT');
  const clientCert = normalizePem(process.env.JUDGE0_CLIENT_CERT, 'JUDGE0_CLIENT_CERT');
  const clientKey = normalizePem(process.env.JUDGE0_CLIENT_KEY, 'JUDGE0_CLIENT_KEY');

  if ((clientCert && !clientKey) || (!clientCert && clientKey)) {
    throw new ApiError(500, 'Incomplete mTLS configuration: both JUDGE0_CLIENT_CERT and JUDGE0_CLIENT_KEY are required.');
  }

  return {
    baseUrl,
    authToken,
    caCert,
    clientCert,
    clientKey,
    hasExplicitUrl: Boolean(newUrl || legacyUrl),
    hasMtls: Boolean(caCert || clientCert || clientKey),
  };
};

const validateJudge0ProviderConfig = () => {
  const cfg = resolveJudge0Config();
  if (!cfg.hasExplicitUrl) {
    throw new ApiError(500, 'JUDGE0_URL (or legacy JUDGE0_API_URL) is required when Judge0 execution is enabled.');
  }
  if (!cfg.authToken) {
    throw new ApiError(500, 'JUDGE0_AUTH_TOKEN (or legacy JUDGE0_API_KEY) is required when Judge0 execution is enabled.');
  }
  if (cfg.baseUrl.startsWith('https://') && !cfg.hasMtls && process.env.NODE_ENV === 'production') {
    throw new ApiError(500, 'mTLS certificates (JUDGE0_CA_CERT, JUDGE0_CLIENT_CERT, JUDGE0_CLIENT_KEY) are required for HTTPS Judge0 in production.');
  }
  return cfg;
};

const getAgent = (cfg) => {
  const isHttps = cfg.baseUrl.startsWith('https://');
  const key = crypto
    .createHash('sha256')
    .update(JSON.stringify({ isHttps, ca: cfg.caCert || '', cert: cfg.clientCert || '', key: cfg.clientKey || '' }))
    .digest('hex');

  if (cachedAgent && cachedAgentKey === key) return cachedAgent;
  if (cachedAgent) cachedAgent.destroy();

  if (isHttps) {
    const opts = {
      keepAlive: true,
      maxSockets: 32,
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2',
      maxVersion: 'TLSv1.3',
    };
    if (cfg.caCert) opts.ca = cfg.caCert;
    if (cfg.clientCert) opts.cert = cfg.clientCert;
    if (cfg.clientKey) opts.key = cfg.clientKey;
    try {
      cachedAgent = new https.Agent(opts);
    } catch (err) {
      throw new ApiError(500, `Invalid Judge0 TLS certificate configuration: ${err.message}`);
    }
  } else {
    cachedAgent = new http.Agent({ keepAlive: true, maxSockets: 32 });
  }
  cachedAgentKey = key;
  return cachedAgent;
};

const closeJudge0Agent = () => {
  if (cachedAgent) {
    cachedAgent.destroy();
    cachedAgent = null;
    cachedAgentKey = null;
  }
};

/**
 * Performs an authenticated HTTP/HTTPS+mTLS JSON request against the configured Judge0 base URL.
 * Rejects redirects, enforces strict TLS verification, and caps response body size.
 */
const requestJudge0Json = (method, endpointPath, { body = null, timeoutMs = 10000, signal = null } = {}) => {
  if (typeof endpointPath !== 'string' || !endpointPath.startsWith('/')) {
    return Promise.reject(new ApiError(500, 'Invalid Judge0 endpoint path.'));
  }

  let cfg;
  try {
    cfg = resolveJudge0Config();
  } catch (err) {
    return Promise.reject(err);
  }

  const target = new URL(endpointPath, cfg.baseUrl);
  const isHttps = target.protocol === 'https:';
  const transport = isHttps ? https : http;
  const payload = body !== null && body !== undefined ? JSON.stringify(body) : null;

  let agent;
  try {
    agent = getAgent(cfg);
  } catch (err) {
    return Promise.reject(err);
  }

  const headers = { Accept: 'application/json' };
  if (cfg.authToken) headers['X-Auth-Token'] = cfg.authToken;
  if (payload !== null) {
    headers['Content-Type'] = 'application/json';
    headers['Content-Length'] = Buffer.byteLength(payload, 'utf8');
  }

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      return reject(new ApiError(503, 'Judge0 request was cancelled.'));
    }

    let settled = false;
    const finish = (err, value) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (signal && onAbort) signal.removeEventListener('abort', onAbort);
      if (err) reject(err);
      else resolve(value);
    };

    const req = transport.request(
      target,
      {
        method,
        agent,
        headers,
        timeout: timeoutMs,
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400) {
          res.resume();
          return finish(new ApiError(503, `Unexpected redirect (HTTP ${status}) from Judge0.`));
        }

        let raw = '';
        let bytes = 0;
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          bytes += Buffer.byteLength(chunk, 'utf8');
          if (bytes > MAX_RESPONSE_BYTES) {
            req.destroy();
            return finish(new ApiError(503, 'Judge0 response exceeded maximum allowed size.'));
          }
          raw += chunk;
        });
        res.on('end', () => {
          let data = null;
          if (raw) {
            try {
              data = JSON.parse(raw);
            } catch {
              return finish(new ApiError(503, `Invalid JSON response from Judge0 (HTTP ${status}).`));
            }
          }
          finish(null, { status, ok: status >= 200 && status < 300, data });
        });
      }
    );

    const timer = setTimeout(() => {
      req.destroy(new Error(`Judge0 request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    const onAbort = () => {
      req.destroy(new Error('Judge0 request aborted'));
      finish(new ApiError(503, 'Judge0 request was cancelled.'));
    };
    if (signal) signal.addEventListener('abort', onAbort, { once: true });

    req.on('timeout', () => {
      req.destroy(new Error(`Judge0 socket timed out after ${timeoutMs}ms`));
    });

    req.on('error', (err) => {
      finish(new ApiError(503, `Judge0 connection error: ${err.message}`));
    });

    if (payload !== null) req.write(payload);
    req.end();
  });
};

module.exports = {
  normalizePem,
  resolveJudge0Config,
  validateJudge0ProviderConfig,
  requestJudge0Json,
  closeJudge0Agent,
};
