import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG'
}

const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  fgBlue: '\x1b[34m',
  fgGreen: '\x1b[32m',
  fgYellow: '\x1b[33m',
  fgRed: '\x1b[31m',
  fgCyan: '\x1b[36m',
  fgMagenta: '\x1b[35m'
};

class Logger {
  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private formatMessage(level: LogLevel, prefix: string, message: string, color: string): string {
    const time = `${COLORS.dim}[${this.getTimestamp()}]${COLORS.reset}`;
    const lvl = `${COLORS.bright}${color}[${level.padEnd(5)}]${COLORS.reset}`;
    const sys = `${COLORS.bright}${COLORS.fgCyan}[${prefix}]${COLORS.reset}`;
    return `${time} ${lvl} ${sys} ${message}`;
  }

  public info(prefix: string, message: string, ...args: any[]): void {
    console.log(this.formatMessage(LogLevel.INFO, prefix, message, COLORS.fgGreen), ...args);
  }

  public warn(prefix: string, message: string, ...args: any[]): void {
    console.warn(this.formatMessage(LogLevel.WARN, prefix, message, COLORS.fgYellow), ...args);
  }

  public error(prefix: string, message: string, ...args: any[]): void {
    console.error(this.formatMessage(LogLevel.ERROR, prefix, message, COLORS.fgRed), ...args);
  }

  public debug(prefix: string, message: string, ...args: any[]): void {
    if (process.env.NODE_ENV === 'development') {
      console.log(this.formatMessage(LogLevel.DEBUG, prefix, message, COLORS.fgMagenta), ...args);
    }
  }

  // Request tracing middleware
  public requestLogger() {
    return (req: Request, res: Response, next: NextFunction) => {
      const requestId = crypto.randomBytes(4).toString('hex');
      const start = Date.now();
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      
      this.info('API', `${COLORS.bright}${req.method}${COLORS.reset} ${req.originalUrl} | ReqID: ${requestId} | IP: ${ip} | User-Agent: ${req.headers['user-agent'] || 'none'}`);

      // Capture performance metrics on finish
      res.on('finish', () => {
        const duration = Date.now() - start;
        const status = res.statusCode;
        let statusColor = COLORS.fgGreen;
        
        if (status >= 400 && status < 500) {
          statusColor = COLORS.fgYellow;
        } else if (status >= 500) {
          statusColor = COLORS.fgRed;
        }

        const formattedStatus = `${statusColor}${status}${COLORS.reset}`;
        const formattedDuration = duration > 500 ? `${COLORS.fgRed}${duration}ms${COLORS.reset}` : `${COLORS.fgGreen}${duration}ms${COLORS.reset}`;

        this.info('API', `↳ ReqID: ${requestId} completed with Status: ${formattedStatus} in ${formattedDuration}`);
      });

      next();
    };
  }
}

export const logger = new Logger();
