import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export type ValidationRule = 'string' | 'number' | 'boolean' | 'array' | 'object' | ((val: any) => boolean);

export interface ValidationSchema {
  [field: string]: {
    type: ValidationRule;
    required?: boolean;
    custom?: (val: any) => string | null; // returns error message if invalid, or null if valid
  };
}

export function validateBody(schema: ValidationSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const body = req.body || {};
    const errors: string[] = [];

    for (const [field, rule] of Object.entries(schema)) {
      const value = body[field];
      const isMissing = value === undefined || value === null || value === '';

      // Check required fields
      if (rule.required && isMissing) {
        errors.push(`Field '${field}' is required and cannot be empty.`);
        continue;
      }

      if (isMissing) {
        continue; // Optional field is missing, skip type checks
      }

      // Check types
      if (typeof rule.type === 'string') {
        const type = rule.type;
        if (type === 'array') {
          if (!Array.isArray(value)) {
            errors.push(`Field '${field}' must be an array.`);
          }
        } else if (type === 'object') {
          if (typeof value !== 'object' || Array.isArray(value)) {
            errors.push(`Field '${field}' must be an object.`);
          }
        } else {
          if (typeof value !== type) {
            errors.push(`Field '${field}' must be of type '${type}'.`);
          }
        }
      } else if (typeof rule.type === 'function') {
        if (!rule.type(value)) {
          errors.push(`Field '${field}' failed validation check.`);
        }
      }

      // Check custom validation rule
      if (rule.custom) {
        const customError = rule.custom(value);
        if (customError) {
          errors.push(`Field '${field}': ${customError}`);
        }
      }
    }

    if (errors.length > 0) {
      logger.warn('VALIDATION', `Bad request received on ${req.method} ${req.originalUrl}: ${errors.join(' | ')}`);
      res.status(400).json({
        error: 'Bad Request',
        message: 'Request parameter validation failed.',
        details: errors
      });
      return;
    }

    next();
  };
}
