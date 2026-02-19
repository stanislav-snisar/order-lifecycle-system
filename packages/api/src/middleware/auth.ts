// ─── API Key Authentication Middleware ───────────────────

import type { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';

export function apiKeyAuth(req: Request, res: Response, next: NextFunction): void {
  const apiKey = req.headers['x-api-key'] as string | undefined;

  if (!apiKey || apiKey !== config.apiKey) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid or missing API key. Provide X-API-Key header.',
      statusCode: 401,
    });
    return;
  }

  next();
}
