import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

interface RateLimiterOptions {
  windowMs: number;      // sliding window size in milliseconds
  maxRequests: number;   // maximum requests allowed in that window
  endpointName: string;  // descriptive name for warning messages
}

// In-memory request store: IP -> Timestamp array
const ipRequestHistory = new Map<string, number[]>();

// Cleanup timer to prevent memory leaks from inactive IPs
const cleanupInterval = setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of ipRequestHistory.entries()) {
    // If the latest timestamp is older than 10 minutes, delete the entry entirely
    if (timestamps.length === 0 || now - timestamps[timestamps.length - 1] > 10 * 60 * 1000) {
      ipRequestHistory.delete(ip);
    }
  }
}, 5 * 60 * 1000);

// Keep process from hanging in test environments
cleanupInterval.unref();

export function createRateLimiter(options: RateLimiterOptions) {
  const { windowMs, maxRequests, endpointName } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    // Secure IP extraction
    let ip = 'unknown';
    
    // Safely extract from X-Forwarded-For if behind a reverse proxy (taking the left-most client IP)
    const forwardedFor = req.headers['x-forwarded-for'];
    if (forwardedFor) {
      const parts = typeof forwardedFor === 'string' ? forwardedFor.split(',') : forwardedFor[0]?.split(',');
      if (parts && parts[0]) {
        ip = parts[0].trim();
      }
    } else {
      ip = req.ip || req.socket.remoteAddress || 'unknown';
    }

    const now = Date.now();

    // Retrieve or initialize request timestamps for this IP
    let timestamps = ipRequestHistory.get(ip) || [];
    
    // Filter timestamps to only keep requests within the current window
    timestamps = timestamps.filter(timestamp => now - timestamp < windowMs);
    
    if (timestamps.length >= maxRequests) {
      logger.warn('SECURITY', `Rate limit breached on [${endpointName}] by IP: ${ip} (${timestamps.length} requests in window)`);
      
      const retryAfterSeconds = Math.ceil((windowMs - (now - timestamps[0])) / 1000);
      
      res.setHeader('Retry-After', retryAfterSeconds);
      res.status(429).json({
        error: 'Too Many Requests',
        message: `You have made too many requests. Please try again in ${retryAfterSeconds} seconds.`,
        retryAfterSeconds
      });
      return;
    }

    // Add the current request timestamp, capping to prevent array bloating
    timestamps.push(now);
    if (timestamps.length > maxRequests + 5) {
      timestamps = timestamps.slice(-maxRequests);
    }
    
    ipRequestHistory.set(ip, timestamps);

    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', maxRequests - timestamps.length);
    res.setHeader('X-RateLimit-Reset', new Date(now + (windowMs - (now - timestamps[0]))).toISOString());

    next();
  };
}

// Default pre-configured limiters
export const aiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10,     // maximum 10 generations per minute
  endpointName: 'AI Creative Suite'
});

export const generalRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 60,     // maximum 60 requests per minute
  endpointName: 'General API'
});
