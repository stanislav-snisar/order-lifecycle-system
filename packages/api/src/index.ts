// ─── API Server Entry Point ─────────────────────────────

import express from 'express';
import cors from 'cors';
import { db } from '@app/database';
import { config } from './config.js';
import { RedisEventBus } from './events/redis-event-bus.js';
import { OrderService } from './services/order-service.js';
import { PaymentService } from './services/payment-service.js';
import { InventoryService } from './services/inventory-service.js';
import { ShippingService } from './services/shipping-service.js';
import { NotificationService } from './services/notification-service.js';
import { createV1Router } from './routes/v1.js';
import { errorHandler } from './middleware/error-handler.js';

const app = express();

// ─── Middleware ────────────────────────────────────────

app.use(cors());
app.use(express.json());

// ─── Bootstrap ────────────────────────────────────────

async function bootstrap(): Promise<void> {
  // 1. Connect database
  await db.init();
  console.log('[API] Database connected');

  // 2. Connect event bus
  const eventBus = new RedisEventBus();
  await eventBus.connect();

  // 3. Create services
  const orderService = new OrderService(eventBus);
  const paymentService = new PaymentService(eventBus);
  const inventoryService = new InventoryService(eventBus);
  const shippingService = new ShippingService(eventBus);
  const notificationService = new NotificationService(eventBus);

  // 4. Register event subscriptions
  await orderService.registerSubscriptions();
  await paymentService.registerSubscriptions();
  await inventoryService.registerSubscriptions();
  await shippingService.registerSubscriptions();
  await notificationService.registerSubscriptions();

  // 5. Mount routes
  app.use('/api/v1', createV1Router(orderService));

  // 6. Error handler (must be last)
  app.use(errorHandler);

  // 7. Start server
  const server = app.listen(config.port, () => {
    console.log(`[API] Server läuft auf Port ${config.port}`);
    console.log(`[API] Health: http://localhost:${config.port}/api/v1/health`);
  });

  // ─── Graceful Shutdown ────────────────────────────
  const shutdown = async () => {
    console.log('\n[API] Shutting down...');
    server.close();
    await eventBus.disconnect();
    await db.disconnect();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[API] Failed to start:', err);
  process.exit(1);
});
