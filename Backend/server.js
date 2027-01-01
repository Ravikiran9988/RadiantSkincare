const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { checkPostgresReady, closePostgresPool, getPostgresPool } = require('./db/pool');
const { getImageStorageStatus } = require('./services/skin/imageStorageService');
const { getEnv, validateEnv, parseOrigins } = require('./config/env');
const logger = require('./utils/logger');

dotenv.config();

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboardRoutes');
const submissionRoutes = require('./routes/submission');
const routineRoutes = require('./routes/routine');
const aiRoutes = require('./routes/ai');
const weatherRoutes = require('./routes/weather');
const recommendationRoutes = require('./routes/recommendations');
const skincarePlanRoutes = require('./routes/skincarePlan');
const haircareRoutes = require('./routes/haircare');
const haircarePlanRoutes = require('./routes/haircarePlan');
const productIntelligenceRoutes = require('./routes/productIntelligence');
const routineManagementRoutes = require('./routes/routineManagement');
const journalHubRoutes = require('./routes/journalHub');
const engagementRoutes = require('./routes/engagement');
const adminRoutes = require('./routes/admin');
const adminCmsRoutes = require('./routes/adminCms');
const assistantRoutes = require('./routes/assistant');
const routineTemplatesRoutes = require('./routes/routineTemplates');
const learningRoutes = require('./routes/learning');
const careToolsRoutes = require('./routes/careTools');

function buildAllowedOrigins() {
  return parseOrigins(process.env.FRONTEND_URL);
}

function createApp() {
  const app = express();
  const env = getEnv();
  const allowedOrigins = buildAllowedOrigins();

  if (env.trustProxy !== false) {
    app.set('trust proxy', env.trustProxy);
  }

  app.use(helmet());
  // Correlation ID middleware for safe request tracing (no PII logged)
  app.use((req, res, next) => {
    const inbound = req.get('x-request-id');
    const requestId =
      typeof inbound === 'string' && /^[A-Za-z0-9._:-]{8,80}$/.test(inbound.trim())
        ? inbound.trim()
        : crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    next();
  });
  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server / curl / test clients without Origin header
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    // Keep the production limit strict; allow parallel browser tests to authenticate in CI.
    max: process.env.NODE_ENV === 'test' ? 500 : 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many authentication requests. Please try again later.' },
  });

  const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many AI analysis requests. Please wait a few minutes.' },
  });

  const weatherLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many weather requests. Please wait a few minutes or use manual climate selection.' },
  });

  // Liveness & readiness probes
  app.get('/', (_req, res) => {
    res.send('Radiant Skincare API is running');
  });

  app.get('/health', (_req, res) => {
    res.json({
      status: 'healthy',
      service: 'radiant-skincare-api',
      timestamp: new Date().toISOString(),
      database: 'postgresql',
    });
  });

  app.get('/ready', async (_req, res) => {
    const pgStatus = await checkPostgresReady();
    return res.status(pgStatus.ready ? 200 : 503).json({
      status: pgStatus.ready ? 'ready' : 'not_ready',
      database: 'postgresql',
      postgres: pgStatus.configured ? (pgStatus.ready ? 'ready' : 'not_ready') : 'not_configured',
      storage: getImageStorageStatus(),
      timestamp: new Date().toISOString(),
    });
  });

  // Rate limits on sensitive authentication & account endpoints
  app.use('/api/register', authLimiter);
  app.use('/api/verify-otp', authLimiter);
  app.use('/api/resend-otp', authLimiter);
  app.use('/api/login', authLimiter);
  app.use('/api/forgot-password', authLimiter);
  app.use('/api/reset-password', authLimiter);
  app.use('/api/user/change-password', authLimiter);
  app.use('/api/user/request-email-change', authLimiter);
  app.use('/api/user/verify-email-change', authLimiter);
  app.use('/api/user/account', authLimiter);
  

  // API Routes
  app.use('/api', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/submit', submissionRoutes);
  app.use('/api/routine', routineRoutes);
  app.use('/api/ai', aiLimiter, aiRoutes);
  app.use('/api/weather', weatherLimiter, weatherRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/skincare-plan', skincarePlanRoutes);
  app.use('/api/haircare', haircareRoutes);
  app.use('/api/haircare-plan', haircarePlanRoutes);
  app.use('/api/product-intelligence', productIntelligenceRoutes);
  app.use('/api/routine-hub', routineManagementRoutes);
  app.use('/api/journal-hub', journalHubRoutes);
  app.use('/api/engagement', engagementRoutes);
  app.use('/api/care-tools', careToolsRoutes);
  app.use('/api/admin/cms', adminCmsRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/assistant', assistantRoutes);
  
app.use('/api/routine-templates', routineTemplatesRoutes);
app.use('/api/learning', learningRoutes);

  // 404 Handler
  app.use((_req, res) => {
    res.status(404).json({ message: 'API route not found' });
  });

  // Global error handler (never leaks stack traces or sensitive values)
  app.use((err, req, res, _next) => {
    if (err.type === 'entity.parse.failed' && err instanceof SyntaxError) {
      return res.status(400).json({ message: 'Invalid JSON request payload' });
    }
    if (err.message === 'Origin not allowed by CORS') {
      return res.status(403).json({ message: 'CORS origin denied' });
    }
    if (err.name === 'MulterError' || err.message?.includes('image files are allowed')) {
      return res.status(400).json({ message: err.message });
    }
    logger.error('Unhandled server error', {
      requestId: req?.requestId || null,
      status: err.status || 500,
      message: err.message,
    });
    return res.status(err.status || 500).json({
      message:
        process.env.NODE_ENV === 'development'
          ? err.message
          : 'Internal server error',
      requestId: req?.requestId || null,
    });
  });

  return { app, allowedOrigins };
}

async function startServer() {
  const env = validateEnv({ requireDb: true });
  // Verify pooled Neon PostgreSQL connectivity on startup (never run migrations on boot)
  const pool = getPostgresPool();
  await pool.query('SELECT 1 AS ok');
  logger.info('Neon PostgreSQL pool connected');

  const { app } = createApp();

  const server = app.listen(env.port, () => {
    logger.info('Server started', { port: env.port, nodeEnv: env.nodeEnv });
  });

  const shutdown = (signal) => {
    logger.info('Shutdown initiated', { signal });
    const forceTimer = setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    server.close(async () => {
      try {
        await closePostgresPool();
        logger.info('Graceful shutdown complete');
        clearTimeout(forceTimer);
        process.exit(0);
      } catch (err) {
        logger.error('Error closing PostgreSQL pool', { message: err.message });
        clearTimeout(forceTimer);
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

if (require.main === module) {
  startServer().catch((err) => {
    logger.error('Failed to start server', { message: err.message });
    process.exit(1);
  });
}

module.exports = { createApp, buildAllowedOrigins };
