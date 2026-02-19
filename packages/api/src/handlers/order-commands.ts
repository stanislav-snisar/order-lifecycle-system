// ─── Order Command Handlers ─────────────────────────────
// POST /orders, POST /orders/:id/cancel, POST /orders/:id/pay

import type { Request, Response, NextFunction } from 'express';
import { OrderService } from '../services/order-service.js';
import { orderRepository } from '../repositories/order-repository.js';
import { BadRequestError, NotFoundError, ConflictError } from '../middleware/error-handler.js';

export function createOrderCommandHandlers(orderService: OrderService) {
  return {
    async createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { customerName, customerEmail, items } = req.body as {
          customerName?: string;
          customerEmail?: string;
          items?: Array<{
            productId: string;
            productName: string;
            quantity: number;
            unitPrice: number;
          }>;
        };

        if (!customerName || !customerEmail || !items || items.length === 0) {
          throw new BadRequestError(
            'customerName, customerEmail, and at least one item are required',
          );
        }

        for (const item of items) {
          if (!item.productId || !item.productName || !item.quantity || !item.unitPrice) {
            throw new BadRequestError(
              'Each item must have productId, productName, quantity, and unitPrice',
            );
          }
          if (item.quantity <= 0 || item.unitPrice <= 0) {
            throw new BadRequestError('quantity and unitPrice must be positive');
          }
        }

        const orderId = await orderService.createOrder({
          customerName,
          customerEmail,
          items,
        });

        const order = await orderRepository.findById(orderId);
        res.status(201).json(order);
      } catch (err) {
        next(err);
      }
    },

    async cancelOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { id } = req.params;
        const { reason } = (req.body || {}) as { reason?: string };

        const order = await orderRepository.findById(id);
        if (!order) throw new NotFoundError(`Order ${id} not found`);

        try {
          await orderService.cancelOrder(id, reason);
        } catch (err) {
          if (err instanceof Error && err.message.includes('Cannot cancel')) {
            throw new ConflictError(err.message);
          }
          throw err;
        }

        const updated = await orderRepository.findById(id);
        res.json(updated);
      } catch (err) {
        next(err);
      }
    },

    async initiatePayment(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { id } = req.params;

        const order = await orderRepository.findById(id);
        if (!order) throw new NotFoundError(`Order ${id} not found`);

        if (order.status !== 'PAYMENT_PENDING') {
          throw new ConflictError(
            `Order is in status ${order.status}, expected PAYMENT_PENDING`,
          );
        }

        // Payment is already initiated automatically on OrderCreated
        // This endpoint is for manual re-trigger if needed
        res.json({ message: 'Payment already in progress', orderId: id, status: order.status });
      } catch (err) {
        next(err);
      }
    },
  };
}
