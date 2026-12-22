const path = require('path');
const fs = require('fs');
const express = require('express');
const compression = require('compression');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { apiLimiter } = require('./shared/middleware/rateLimiter');
const errorHandler = require('./shared/middleware/errorHandler');
const ApiError = require('./shared/utils/ApiError');

// Route imports
const resolveTenant = require('./shared/middleware/resolveTenant');
const platformRoutes = require('./platform/routes/platform.routes');
const authRoutes = require('./auth/routes/auth.routes');
const adminRoutes = require('./admin/routes/admin.routes');
const departmentRoutes = require('./department/routes/department.routes');
const teacherRoutes = require('./teacher/routes/teacher.routes');
const studentRoutes = require('./student/routes/student.routes');

const app = express();

// Trust reverse proxy (Railway, Render, NGINX) for accurate client IP and rate limiting
app.set('trust proxy', 1);

// ─── High-Performance Compression & Caching ──────────────────────────────
// Gzip & Deflate all responses > 1KB to optimize mobile and desktop network transit times
app.use(
  compression({
    level: 6,
    threshold: 1024,
    filter: (req, res) => {
      if (req.headers['x-no-compression']) return false;
      return compression.filter(req, res);
    },
  })
);

const allowedOrigins = (process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((url) => url.trim().replace(/\/$/, ''))
  : ['http://localhost:5173']
).filter((origin) => origin && origin !== '*');

// ─── Security Middleware ───────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'blob:', 'https://cdn.jsdelivr.net'],
        workerSrc: ["'self'", 'blob:'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://cdn.jsdelivr.net'],
        fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'", ...allowedOrigins],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / non-browser requests with no Origin header, or explicitly configured origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (process.env.NODE_ENV !== 'production' && /^http:\/\/localhost:\d+$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true, // Allow cookies
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-College-Code', 'x-college-code', 'Accept'],
  })
);

// ─── General Middleware ────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// CSRF defense-in-depth for cookie-authenticated state-changing requests
app.use('/api', (req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  if (!req.cookies?.token || req.headers.authorization?.startsWith('Bearer ')) return next();
  const rawOrigin = req.headers.origin || req.headers.referer;
  if (!rawOrigin) {
    if (process.env.NODE_ENV === 'production') {
      return next(new ApiError(403, 'Missing request origin for cookie-authenticated mutation.'));
    }
    return next();
  }
  let origin;
  try { origin = new URL(rawOrigin).origin; } catch { return next(new ApiError(403, 'Invalid request origin.')); }
  const isLocalDev = process.env.NODE_ENV !== 'production' && /^http:\/\/localhost:\d+$/.test(origin);
  if (allowedOrigins.includes(origin) || isLocalDev) return next();
  return next(new ApiError(403, 'Cross-origin state-changing request blocked.'));
});

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ─── Rate Limiting ─────────────────────────────────────────────────────────
app.use('/api', apiLimiter);

// ─── Health & Readiness Checks ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'alive',
    timestamp: new Date().toISOString(),
  });
});

app.get('/ready', async (req, res) => {
  const mongoose = require('mongoose');
  const { isRedisConnected } = require('./shared/config/redis');
  const { getExecutionEngine } = require('./shared/services/judgeService');
  const { getJudgeQueueStats } = require('./shared/services/judgeQueue');

  const mongoReady = mongoose.connection.readyState === 1;
  const redisReady = isRedisConnected();
  const executionEngine = await getExecutionEngine().catch(() => 'unavailable');
  const queueStats = await getJudgeQueueStats().catch(() => null);
  const ready = mongoReady && executionEngine !== 'unavailable';

  res.status(ready ? 200 : 503).json({
    success: ready,
    status: ready ? 'ready' : 'degraded',
    checks: {
      mongodb: mongoReady ? 'connected' : 'disconnected',
      redis: redisReady ? 'connected' : 'disconnected',
      executionEngine,
      judgeQueue: queueStats,
    },
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.send("Working");
});

// Multi-Tenant Isolation resolver for all tenant API routes
app.use('/api/v1', (req, res, next) => {
  if (req.path.startsWith('/platform')) {
    return next(); // Platform super-admin routes bypass tenant resolver
  }
  return resolveTenant(req, res, next);
});

app.use('/api/v1/platform', platformRoutes);
app.use('/api/v1/micro-hub', require('./platform/routes/microHubTenant.routes'));
app.use(
  '/api/v1/notifications',
  require('./shared/middleware/authenticate'),
  require('./notifications/routes/notification.routes')((req) => ({ id: req.user?._id, kind: 'user' }))
);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/college', adminRoutes);
app.use('/api/v1/department', departmentRoutes);
app.use('/api/v1/teacher', teacherRoutes);
app.use('/api/v1/student', studentRoutes);
app.use('/api/v1', studentRoutes);

// ─── Frontend Static Files (Single-Host Production Deployment) ─────────────
const distCandidates = [
  path.join(__dirname, '../public'),
  path.join(__dirname, '../../public'),
  path.join(__dirname, '../../client/dist'),
];

const clientDistPath = distCandidates.find((dir) => fs.existsSync(dir));

if (clientDistPath) {
  app.use(express.static(clientDistPath));

  // SPA fallback for all frontend routes (excluding /api and /health)
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.originalUrl.startsWith('/api') && !req.originalUrl.startsWith('/health')) {
      return res.sendFile(path.join(clientDistPath, 'index.html'));
    }
    next();
  });
}

// ─── 404 Handler ───────────────────────────────────────────────────────────
app.use((req, res, next) => {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} not found`));
});

// ─── Global Error Handler ──────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
