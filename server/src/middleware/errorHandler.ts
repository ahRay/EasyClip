import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation error',
      code: 'VALIDATION_ERROR',
      details: err.errors,
    });
    return;
  }

  if (err.message.includes('Unsupported URL')) {
    res.status(400).json({
      error: err.message,
      code: 'UNSUPPORTED_URL',
    });
    return;
  }

  if (err.message.includes('timeout') || err.message.includes('Timeout')) {
    res.status(504).json({
      error: 'Page loading timed out',
      code: 'PARSE_TIMEOUT',
    });
    return;
  }

  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
}
