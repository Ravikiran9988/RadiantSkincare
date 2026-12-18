const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboardRoutes');
const submissionRoutes = require('./routes/submission');
const consultationRoutes = require('./routes/consultation');
const chatRoutes = require('./routes/chat');
const doctorAuthRoutes = require('./routes/doctorAuth');
const doctorRoutes = require('./routes/doctor');
const routineRoutes = require('./routes/routine');
const aiRoutes = require('./routes/ai');
const weatherRoutes = require('./routes/weather');
const chatSocket = require('./sockets/chatSocket');

function buildAllowedOrigins() {
  const configured = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (configured.length > 0) return configured;
  return ['http://localhost:5173', 'http://127.0.0.1:5173'];
}

function createApp() {
  const app = express();
  const allowedOrigins = buildAllowedOrigins();

  app.use(helmet());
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
    max: 60,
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

  // Health & root
  app.get('/', (_req, res) => {
    res.send('🌟 Radiant Skincare API is running');
  });

  app.get('/health', (_req, res) => {
    res.json({
      status: 'healthy',
      service: 'radiant-skincare-api',
      timestamp: new Date().toISOString(),
      dbState: mongoose.connection.readyState,
    });
  });

  // API Routes (preserving all V1 endpoints)
  app.use('/api/register', authLimiter);
  app.use('/api/verify-otp', authLimiter);
  app.use('/api/resend-otp', authLimiter);
  app.use('/api/login', authLimiter);
  app.use('/api/doctor/login', authLimiter);

  app.use('/api', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/submit', submissionRoutes);
  app.use('/api/consultation', consultationRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/doctor', doctorAuthRoutes);
  app.use('/api/doctor', doctorRoutes);
  app.use('/api/routine', routineRoutes);
  app.use('/api/ai', aiLimiter, aiRoutes);
  app.use('/api/weather', weatherRoutes);

  // 404 Handler
  app.use((_req, res) => {
    res.status(404).json({ message: 'API route not found' });
  });

  // Global error handler (no stack leaks in production)
  app.use((err, _req, res, _next) => {
    if (err.message === 'Origin not allowed by CORS') {
      return res.status(403).json({ message: 'CORS origin denied' });
    }
    if (err.name === 'MulterError' || err.message?.includes('image files are allowed')) {
      return res.status(400).json({ message: err.message });
    }
    console.error('Unhandled server error:', err.message);
    return res.status(err.status || 500).json({
      message:
        process.env.NODE_ENV === 'development'
          ? err.message
          : 'Internal server error',
    });
  });

  return { app, allowedOrigins };
}

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
    console.error('❌ FATAL: JWT_SECRET environment variable must be set (min 16 chars).');
    process.exit(1);
  }

  await connectDB();

  const { app, allowedOrigins } = createApp();
  const server = http.createServer(app);
  const io = socketIo(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  chatSocket(io);

  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Closing server gracefully...`);
    io.close();
    server.close(async () => {
      try {
        await mongoose.connection.close();
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  });
}

module.exports = { createApp, buildAllowedOrigins };
