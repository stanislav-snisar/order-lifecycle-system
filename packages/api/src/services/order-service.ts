// ─── Order Service ──────────────────────────────────────
// State Machine + Event Emission + Event Subscribers

import { v4 as uuid } from 'uuid';
import { OrderStatus } from '@app/database';
import type { EventBus } from '../events/event-bus.js';
import {
  EVENT_CHANNELS,
  type DomainEvent,
  type OrderCreatedPayload,
  type OrderCancelledPayload,
  type OrderStatusChangedPayload,
  type PaymentAuthorizedPayload,
  type PaymentFailedPayload,
  type StockReservedPayload,
  type StockReservationFailedPayload,
  type OrderPackedPayload,
  type OrderShippedPayload,
  type OrderDeliveredPayload,
} from '../events/types.js';
import { orderRepository, type CreateOrderInput } from '../repositories/order-repository.js';
import { eventRepository } from '../repositories/event-repository.js';

// ─── Valid State Transitions ────────────────────────────

const VALID_TRANSITIONS: Record<string, string[]> = {
  CREATED: ['PAYMENT_PENDING', 'CANCELLED'],
  PAYMENT_PENDING: ['PAID', 'PAYMENT_FAILED', 'CANCELLED'],
  PAID: ['RESERVED', 'CANCELLED'],
  RESERVED: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  PAYMENT_FAILED: ['CANCELLED'],
  CANCELLED: [],
};

function canTransition(from: string, to: string): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export class OrderService {
  constructor(private eventBus: EventBus) {}

  // ─── Commands ───────────────────────────────────────

  async createOrder(input: CreateOrderInput): Promise<string> {
    const order = await orderRepository.create(input);

    // Emit OrderCreated
    const createdEvent: DomainEvent<OrderCreatedPayload> = {
      eventId: uuid(),
      eventType: 'OrderCreated',
      aggregateId: order.id,
      aggregateType: 'order',
      payload: {
        orderId: order.id,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        items: input.items,
        totalAmount: order.totalAmount,
      },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(createdEvent);
    await this.eventBus.publish(EVENT_CHANNELS.ORDER, createdEvent);

    // Transition to PAYMENT_PENDING
    await this.transitionStatus(order.id, 'CREATED', OrderStatus.PAYMENT_PENDING);

    return order.id;
  }

  async cancelOrder(orderId: string, reason?: string): Promise<void> {
    const order = await orderRepository.findById(orderId);
    if (!order) throw new Error(`Order ${orderId} not found`);

    if (!canTransition(order.status, 'CANCELLED')) {
      throw new Error(`Cannot cancel order in status ${order.status}`);
    }

    const previousStatus = order.status;
    await orderRepository.updateStatus(orderId, OrderStatus.CANCELLED);

    const event: DomainEvent<OrderCancelledPayload> = {
      eventId: uuid(),
      eventType: 'OrderCancelled',
      aggregateId: orderId,
      aggregateType: 'order',
      payload: { orderId, reason, previousStatus },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(event);
    await this.eventBus.publish(EVENT_CHANNELS.ORDER, event);
  }

  // ─── State Transition Helper ────────────────────────

  private async transitionStatus(
    orderId: string,
    fromStatus: string,
    toStatus: OrderStatus,
  ): Promise<void> {
    if (!canTransition(fromStatus, toStatus)) {
      console.warn(
        `[OrderService] Invalid transition ${fromStatus} → ${toStatus} for order ${orderId}`,
      );
      return;
    }

    await orderRepository.updateStatus(orderId, toStatus);

    const event: DomainEvent<OrderStatusChangedPayload> = {
      eventId: uuid(),
      eventType: 'OrderStatusChanged',
      aggregateId: orderId,
      aggregateType: 'order',
      payload: {
        orderId,
        previousStatus: fromStatus,
        newStatus: toStatus,
      },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(event);
    await this.eventBus.publish(EVENT_CHANNELS.ORDER, event);
  }

  // ─── Event Subscribers ──────────────────────────────

  async registerSubscriptions(): Promise<void> {
    // Listen to payment events
    await this.eventBus.subscribe(EVENT_CHANNELS.PAYMENT, async (event) => {
      switch (event.eventType) {
        case 'PaymentAuthorized': {
          const payload = event.payload as PaymentAuthorizedPayload;
          const order = await orderRepository.findById(payload.orderId);
          if (order && order.status === 'PAYMENT_PENDING') {
            await this.transitionStatus(payload.orderId, order.status, OrderStatus.PAID);
          }
          break;
        }
        case 'PaymentFailed': {
          const payload = event.payload as PaymentFailedPayload;
          const order = await orderRepository.findById(payload.orderId);
          if (order && order.status === 'PAYMENT_PENDING') {
            await this.transitionStatus(payload.orderId, order.status, OrderStatus.PAYMENT_FAILED);
          }
          break;
        }
      }
    });

    // Listen to inventory events
    await this.eventBus.subscribe(EVENT_CHANNELS.INVENTORY, async (event) => {
      switch (event.eventType) {
        case 'StockReserved': {
          const payload = event.payload as StockReservedPayload;
          const order = await orderRepository.findById(payload.orderId);
          if (order && order.status === 'PAID') {
            await this.transitionStatus(payload.orderId, order.status, OrderStatus.RESERVED);
          }
          break;
        }
        case 'StockReservationFailed': {
          const payload = event.payload as StockReservationFailedPayload;
          const order = await orderRepository.findById(payload.orderId);
          if (order && canTransition(order.status, 'CANCELLED')) {
            await this.transitionStatus(payload.orderId, order.status, OrderStatus.CANCELLED);
          }
          break;
        }
      }
    });

    // Listen to shipping events
    await this.eventBus.subscribe(EVENT_CHANNELS.SHIPPING, async (event) => {
      switch (event.eventType) {
        case 'OrderPacked': {
          const payload = event.payload as OrderPackedPayload;
          const order = await orderRepository.findById(payload.orderId);
          if (order && order.status === 'RESERVED') {
            await this.transitionStatus(payload.orderId, order.status, OrderStatus.PACKED);
          }
          break;
        }
        case 'OrderShipped': {
          const payload = event.payload as OrderShippedPayload;
          const order = await orderRepository.findById(payload.orderId);
          if (order && order.status === 'PACKED') {
            await this.transitionStatus(payload.orderId, order.status, OrderStatus.SHIPPED);
          }
          break;
        }
        case 'OrderDelivered': {
          const payload = event.payload as OrderDeliveredPayload;
          const order = await orderRepository.findById(payload.orderId);
          if (order && order.status === 'SHIPPED') {
            await this.transitionStatus(payload.orderId, order.status, OrderStatus.DELIVERED);
          }
          break;
        }
      }
    });

    console.log('[OrderService] Subscriptions registered');
  }
}
