// ─── Order Query Handlers ───────────────────────────────
// GET /orders, GET /orders/:id, GET /orders/:id/events, GET /inventory

import type { Request, Response, NextFunction } from 'express';
import type { OrderStatus } from '@app/database';
import { orderRepository } from '../repositories/order-repository.js';
import { eventRepository } from '../repositories/event-repository.js';
import { inventoryRepository } from '../repositories/inventory-repository.js';
import { NotFoundError } from '../middleware/error-handler.js';

export const orderQueryHandlers = {
  async listOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = req.query['status'] as OrderStatus | undefined;
      const limit = parseInt(req.query['limit'] as string) || 20;
      const offset = parseInt(req.query['offset'] as string) || 0;

      const { orders, total } = await orderRepository.findAll({ status, limit, offset });

      res.json({
        data: orders,
        pagination: { total, limit, offset, hasMore: offset + limit < total },
      });
    } catch (err) {
      next(err);
    }
  },

  async getOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const order = await orderRepository.findById(id);
      if (!order) throw new NotFoundError(`Order ${id} not found`);
      res.json(order);
    } catch (err) {
      next(err);
    }
  },

  async getOrderEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const order = await orderRepository.findById(id);
      if (!order) throw new NotFoundError(`Order ${id} not found`);

      const events = await eventRepository.findByAggregateId(id);

      // Also find events from related aggregates (payments, shipments, inventory)
      const relatedEvents = await eventRepository.findByAggregateId(id, undefined);

      // Merge and deduplicate
      const allEvents = [...events];
      for (const re of relatedEvents) {
        if (!allEvents.some((e) => e.id === re.id)) {
          allEvents.push(re);
        }
      }

      // Also search for events where the orderId is in the payload
      const payloadEvents = await eventRepository.findAll({ limit: 500 });
      for (const pe of payloadEvents) {
        const payload = pe.payload as Record<string, unknown>;
        if (payload['orderId'] === id && !allEvents.some((e) => e.id === pe.id)) {
          allEvents.push(pe);
        }
      }

      allEvents.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );

      res.json(allEvents);
    } catch (err) {
      next(err);
    }
  },

  async listInventory(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const items = await inventoryRepository.findAll();
      res.json(items);
    } catch (err) {
      next(err);
    }
  },
};
