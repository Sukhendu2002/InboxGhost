import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createClient } from 'redis';
import { addressRoutes } from './routes/address';
import { inboxRoutes } from './routes/inbox';
import { testRoutes } from './routes/test';
import { healthRoutes } from './routes/health';
import { debugRoutes } from './routes/debug';
import { setupWebSocket } from './services/websocket';
import { logger } from './services/logger';
import { SMTPReceiver } from './services/smtpReceiver';
import { EmailPoller } from './services/emailPoller';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      process.env.FRONTEND_URL || "http://localhost:3000",
      "https://inboxghost.email",
      "https://www.inboxghost.email",
      "https://inbox-ghost.vercel.app",
      /\.vercel\.app$/,
      "http://localhost:3000",
      "http://127.0.0.1:3000"
    ],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Redis client setup
export const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || "http://localhost:3000",
    "https://inboxghost.email",
    "https://www.inboxghost.email",
    "https://inbox-ghost.vercel.app",
    /\.vercel\.app$/,
    "http://localhost:3000",
    "http://127.0.0.1:3000"
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('combined', { stream: { write: (message: string) => logger.info(message.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/v1/address', addressRoutes);
app.use('/api/v1/inbox', inboxRoutes);
app.use('/api/test', testRoutes);
app.use('/api/debug', debugRoutes);
app.use('/api', healthRoutes);

// WebSocket setup
setupWebSocket(io);

// Make io globally available for broadcasting
declare global {
  var io: Server;
}
global.io = io;

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    // Connect to Redis
    await redisClient.connect();
    logger.info('Connected to Redis');

    // Start SMTP receiver (for direct SMTP if port 25 is available)
    const smtpReceiver = new SMTPReceiver();
    smtpReceiver.start(2527);
    logger.info('SMTP receiver started on port 2527');

    // Start email poller for Hostinger
    const emailPoller = new EmailPoller();
    emailPoller.start();
    logger.info('Email poller started for Hostinger');

    // Start server
    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await redisClient.quit();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

startServer();