const { resolveJudge0Config, validateJudge0ProviderConfig } = require('../services/judgeClient');

const alwaysRequired = [
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'CLIENT_URL',
];

const smtpRequired = [
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
];

const validateEnv = () => {
  const missing = alwaysRequired.filter((key) => !process.env[key]);

  // Only require SMTP vars when email sending is enabled
  const skipEmail = process.env.DEV_SKIP_EMAIL_VERIFY === 'true';
  if (!skipEmail) {
    smtpRequired.forEach((key) => {
      if (!process.env[key]) missing.push(key);
    });
  }

  if (missing.length > 0) {
    console.error(`❌ Missing required environment variables:\n  ${missing.join('\n  ')}`);
    console.error('Check your .env file against .env.example');
    process.exit(1);
  }

  if (process.env.NODE_ENV === 'production') {
    const secret = String(process.env.JWT_SECRET || '');
    if (secret.length < 32 || /change_this|your_super_secret|dev-secret/i.test(secret)) {
      console.error('❌ Insecure JWT_SECRET in production: must be at least 32 characters and non-placeholder.');
      process.exit(1);
    }
    if (skipEmail) {
      console.error('❌ DEV_SKIP_EMAIL_VERIFY=true is forbidden in production.');
      process.exit(1);
    }
    if (process.env.ALLOW_UNSANDBOXED_LOCAL_EXECUTION === 'true') {
      console.error('❌ ALLOW_UNSANDBOXED_LOCAL_EXECUTION=true is forbidden in production.');
      process.exit(1);
    }
  }

  if (skipEmail) {
    console.warn('⚠️  DEV_SKIP_EMAIL_VERIFY=true — email verification is disabled');
  }

  if (process.env.EXECUTION_PROVIDER === 'judge0' || process.env.REQUIRE_JUDGE0 === 'true') {
    try {
      validateJudge0ProviderConfig();
    } catch (err) {
      console.error(`❌ Invalid Judge0 configuration: ${err.message}`);
      process.exit(1);
    }
  } else if (process.env.JUDGE0_URL || process.env.JUDGE0_API_URL || process.env.JUDGE0_AUTH_TOKEN || process.env.JUDGE0_API_KEY || process.env.JUDGE0_CA_CERT || process.env.JUDGE0_CLIENT_CERT || process.env.JUDGE0_CLIENT_KEY) {
    try {
      resolveJudge0Config();
    } catch (err) {
      // Partial or conflicting Judge0 vars must not disrupt default local_sandbox startup
      console.warn(`⚠️  Ignoring incomplete/conflicting Judge0 configuration while local_sandbox is active: ${err.message}`);
    }
  }

  console.log('✅ Environment variables validated');
};

module.exports = validateEnv;
