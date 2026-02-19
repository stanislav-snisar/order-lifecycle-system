// ─── API Configuration ──────────────────────────────────

export const config = {
  port: parseInt(process.env.API_PORT || '3001', 10),
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  apiKey: process.env.API_KEY || 'dev-api-key-change-in-production',
  logLevel: process.env.LOG_LEVEL || 'info',
  nodeEnv: process.env.NODE_ENV || 'development',
} as const;
