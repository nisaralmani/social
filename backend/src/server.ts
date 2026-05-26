import express from 'express';
import cors from 'cors';
import './config/env'; // Triggers environment health diagnostics on startup
import { logger } from './utils/logger';
import { generalRateLimiter } from './middleware/rateLimiter';
import apiRouter from './routes/api';

const app = express();
const PORT = process.env.PORT || 5000;

// Security Headers Middleware (Dynamic Shopify Frame Allowance)
app.use((req, res, next) => {
  const shop = req.query.shop || req.headers['x-shopify-shop-domain'];
  
  if (shop) {
    // Dynamically allow the specific merchant's shopify admin domain to frame the application
    res.setHeader('Content-Security-Policy', `frame-ancestors 'self' https://${shop} https://admin.shopify.com;`);
  } else {
    // Standard safety fallback for standalone mode
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'none';");
  }
  
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Security and utility CORS configuration
const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:3000';
app.use(cors({
  origin: allowedOrigin,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Express body parsers with size limit and raw body capture for webhooks signature validation
app.use(express.json({
  limit: '10mb',
  verify: (req: any, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Observability and request tracing pipeline
app.use(logger.requestLogger());

// Global API rate limiting protection
app.use('/api', generalRateLimiter);

// Core API routing entry point
app.use('/api', apiRouter);

// Health check hook
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Default 404 page
app.use((req, res, next) => {
  res.status(404).json({ error: 'Endpoint route not found' });
});

// Global error handler middleware (safe logs error, does not leak raw SQL/errors details in production)
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('CRITICAL', `Unhandled Exception: ${err.message || err}`, err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' 
      ? err.message 
      : 'An unexpected error occurred. Please contact system support.'
  });
});

const server = app.listen(PORT, () => {
  console.log(`=============================================================`);
  console.log(`🚀 AI Social Content Engine Server is running on port ${PORT}`);
  console.log(`📡 Health Check URL: http://localhost:${PORT}/health`);
  console.log(`⚙️  Environment mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`=============================================================`);
});

// Graceful Shutdown Handler
const handleGracefulShutdown = (signal: string) => {
  console.log(`\n🛑 Received ${signal}. Initiating graceful shutdown...`);
  server.close(() => {
    console.log('💤 Express server closed and active sockets disconnected.');
    process.exit(0);
  });
  
  // Timeout safeguard
  setTimeout(() => {
    console.error('⚠️ Forcefully exiting server process after timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
