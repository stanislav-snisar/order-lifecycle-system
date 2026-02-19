// ─── API v1 Router ──────────────────────────────────────

import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { healthHandler } from '../handlers/health-handler.js';
import { createOrderCommandHandlers } from '../handlers/order-commands.js';
import { orderQueryHandlers } from '../handlers/order-queries.js';
import { apiKeyAuth } from '../middleware/auth.js';
import type { OrderService } from '../services/order-service.js';

export function createV1Router(orderService: OrderService): RouterType {
  const router: RouterType = Router();

  const commands = createOrderCommandHandlers(orderService);

  // ─── Health ─────────────────────────────────────────
  router.get('/health', healthHandler);

  // ─── Commands (require API key) ─────────────────────
  router.post('/orders', apiKeyAuth, commands.createOrder);
  router.post('/orders/:id/cancel', apiKeyAuth, commands.cancelOrder);
  router.post('/orders/:id/pay', apiKeyAuth, commands.initiatePayment);

  // ─── Queries (public) ──────────────────────────────
  router.get('/orders', orderQueryHandlers.listOrders);
  router.get('/orders/:id', orderQueryHandlers.getOrder);
  router.get('/orders/:id/events', orderQueryHandlers.getOrderEvents);
  router.get('/inventory', orderQueryHandlers.listInventory);

  return router;
}
