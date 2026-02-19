// ─── Notification Service ───────────────────────────────
// Subscribes to ALL event channels and logs notifications

import type { EventBus } from '../events/event-bus.js';
import { EVENT_CHANNELS, type DomainEvent } from '../events/types.js';

const EVENT_LABELS: Record<string, string> = {
  // Order
  OrderCreated: 'New order created',
  OrderCancelled: 'Order was cancelled',
  OrderStatusChanged: 'Order status updated',
  // Payment
  PaymentRequested: 'Payment initiated',
  PaymentAuthorized: 'Payment authorized',
  PaymentFailed: 'Payment failed',
  PaymentCaptured: 'Payment captured',
  PaymentRefunded: 'Payment refunded',
  // Inventory
  StockReserved: 'Stock reserved for order',
  StockReservationFailed: 'Stock reservation failed',
  StockReleased: 'Stock released back to inventory',
  // Shipping
  ShipmentCreated: 'Shipment created',
  OrderPacked: 'Order packed and ready',
  OrderShipped: 'Order shipped',
  OrderDelivered: 'Order delivered',
};

export class NotificationService {
  constructor(private eventBus: EventBus) {}

  async registerSubscriptions(): Promise<void> {
    const channels = [
      EVENT_CHANNELS.ORDER,
      EVENT_CHANNELS.PAYMENT,
      EVENT_CHANNELS.INVENTORY,
      EVENT_CHANNELS.SHIPPING,
    ];

    for (const channel of channels) {
      await this.eventBus.subscribe(channel, (event) => this.handleEvent(event));
    }

    console.log('[NotificationService] Subscriptions registered (all channels)');
  }

  private async handleEvent(event: DomainEvent): Promise<void> {
    const label = EVENT_LABELS[event.eventType] || event.eventType;
    const payload = event.payload as Record<string, unknown>;

    console.log(
      `[Notification] ${label} | ${event.eventType} | aggregate=${event.aggregateId} | orderId=${payload['orderId'] || event.aggregateId}`,
    );
  }
}
