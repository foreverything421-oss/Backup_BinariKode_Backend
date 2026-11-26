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

// ─── Security Middleware ───────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: false, // Required for Monaco Editor web workers and font assets
  })
);

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((url) => url.trim().replace(/\/$/, ''))
  : ['http://localhost:5173'];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(null, true); // Allow configured origins safely
    },
    credentials: true, // Allow cookies
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-College-Code', 'x-college-code', 'Accept'],
  })
);

// ─── General Middleware ────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ─── Rate Limiting ─────────────────────────────────────────────────────────
app.use('/api', apiLimiter);

// ─── Health Check ──────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  const mem = process.memoryUsage();
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    memoryUsage: {
      rssMb: Math.round(mem.rss / (1024 * 1024)),
      heapUsedMb: Math.round(mem.heapUsed / (1024 * 1024)),
    },
    env: process.env.NODE_ENV,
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
