// ─── Shipping Service ───────────────────────────────────
// Shipment creation, packing, shipping, delivery (simulated delays)

import { v4 as uuid } from 'uuid';
import type { EventBus } from '../events/event-bus.js';
import {
  EVENT_CHANNELS,
  type DomainEvent,
  type StockReservedPayload,
  type ShipmentCreatedPayload,
  type OrderPackedPayload,
  type OrderShippedPayload,
  type OrderDeliveredPayload,
} from '../events/types.js';
import { orderRepository } from '../repositories/order-repository.js';
import { shipmentRepository } from '../repositories/shipment-repository.js';
import { eventRepository } from '../repositories/event-repository.js';

export class ShippingService {
  constructor(private eventBus: EventBus) {}

  async registerSubscriptions(): Promise<void> {
    // Listen to inventory events — start shipping after stock is reserved
    await this.eventBus.subscribe(EVENT_CHANNELS.INVENTORY, async (event) => {
      if (event.eventType === 'StockReserved') {
        await this.handleStockReserved(event.payload as StockReservedPayload);
      }
    });

    console.log('[ShippingService] Subscriptions registered');
  }

  private async handleStockReserved(payload: StockReservedPayload): Promise<void> {
    const order = await orderRepository.findById(payload.orderId);
    if (!order) return;

    // Create shipment
    const shipment = await shipmentRepository.create({
      orderId: payload.orderId,
      address: `Shipping address for ${(order as { customerName: string }).customerName}`,
    });

    // Emit ShipmentCreated
    const createdEvent: DomainEvent<ShipmentCreatedPayload> = {
      eventId: uuid(),
      eventType: 'ShipmentCreated',
      aggregateId: shipment.id,
      aggregateType: 'shipment',
      payload: {
        orderId: payload.orderId,
        shipmentId: shipment.id,
        address: shipment.address,
      },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(createdEvent);
    await this.eventBus.publish(EVENT_CHANNELS.SHIPPING, createdEvent);

    // Simulate packing (3s)
    setTimeout(() => {
      this.packOrder(payload.orderId, shipment.id);
    }, 3000);
  }

  private async packOrder(orderId: string, shipmentId: string): Promise<void> {
    await shipmentRepository.updateStatus(shipmentId, 'PACKED');

    const event: DomainEvent<OrderPackedPayload> = {
      eventId: uuid(),
      eventType: 'OrderPacked',
      aggregateId: shipmentId,
      aggregateType: 'shipment',
      payload: { orderId, shipmentId },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(event);
    await this.eventBus.publish(EVENT_CHANNELS.SHIPPING, event);

    // Simulate shipping (3s)
    setTimeout(() => {
      this.shipOrder(orderId, shipmentId);
    }, 3000);
  }

  private async shipOrder(orderId: string, shipmentId: string): Promise<void> {
    const trackingNumber = `TRK-${uuid().slice(0, 8).toUpperCase()}`;
    const carrier = 'DHL Express';

    await shipmentRepository.updateStatus(shipmentId, 'SHIPPED', {
      trackingNumber,
      carrier,
    });

    const event: DomainEvent<OrderShippedPayload> = {
      eventId: uuid(),
      eventType: 'OrderShipped',
      aggregateId: shipmentId,
      aggregateType: 'shipment',
      payload: { orderId, shipmentId, trackingNumber, carrier },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(event);
    await this.eventBus.publish(EVENT_CHANNELS.SHIPPING, event);

    // Simulate delivery (3s)
    setTimeout(() => {
      this.deliverOrder(orderId, shipmentId);
    }, 3000);
  }

  private async deliverOrder(orderId: string, shipmentId: string): Promise<void> {
    await shipmentRepository.updateStatus(shipmentId, 'DELIVERED');

    const event: DomainEvent<OrderDeliveredPayload> = {
      eventId: uuid(),
      eventType: 'OrderDelivered',
      aggregateId: shipmentId,
      aggregateType: 'shipment',
      payload: { orderId, shipmentId },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(event);
    await this.eventBus.publish(EVENT_CHANNELS.SHIPPING, event);
  }
}
