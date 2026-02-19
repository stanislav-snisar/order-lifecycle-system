// ─── Inventory Service ──────────────────────────────────
// Stock reservation, release, and deduction

import { v4 as uuid } from 'uuid';
import type { EventBus } from '../events/event-bus.js';
import {
  EVENT_CHANNELS,
  type DomainEvent,
  type OrderStatusChangedPayload,
  type OrderCancelledPayload,
  type StockReservedPayload,
  type StockReservationFailedPayload,
  type StockReleasedPayload,
} from '../events/types.js';
import { orderRepository } from '../repositories/order-repository.js';
import { inventoryRepository } from '../repositories/inventory-repository.js';
import { eventRepository } from '../repositories/event-repository.js';

export class InventoryService {
  constructor(private eventBus: EventBus) {}

  async registerSubscriptions(): Promise<void> {
    // Listen to order events for stock operations
    await this.eventBus.subscribe(EVENT_CHANNELS.ORDER, async (event) => {
      switch (event.eventType) {
        case 'OrderStatusChanged': {
          const payload = event.payload as OrderStatusChangedPayload;
          if (payload.newStatus === 'PAID') {
            await this.handleOrderPaid(payload.orderId);
          }
          break;
        }
        case 'OrderCancelled':
          await this.handleOrderCancelled(event.payload as OrderCancelledPayload);
          break;
      }
    });

    console.log('[InventoryService] Subscriptions registered');
  }

  private async handleOrderPaid(orderId: string): Promise<void> {
    const order = await orderRepository.findById(orderId);
    if (!order) return;

    // Use type assertion since findById includes items via `include`
    const items = (order as { items?: Array<{ productId: string; productName?: string; quantity: number }> }).items;
    if (!items || items.length === 0) return;

    const failedItems: Array<{
      productId: string;
      requestedQuantity: number;
      availableStock: number;
    }> = [];

    const reservedItems: Array<{ productId: string; quantity: number }> = [];

    for (const item of items) {
      try {
        await inventoryRepository.reserveStock(item.productId, item.quantity);
        reservedItems.push({ productId: item.productId, quantity: item.quantity });
      } catch {
        const inventoryItem = await inventoryRepository.findByProductId(item.productId);
        failedItems.push({
          productId: item.productId,
          requestedQuantity: item.quantity,
          availableStock: inventoryItem
            ? inventoryItem.stock - inventoryItem.reservedStock
            : 0,
        });
      }
    }

    if (failedItems.length > 0) {
      // Rollback any successful reservations
      for (const reserved of reservedItems) {
        await inventoryRepository.releaseStock(reserved.productId, reserved.quantity);
      }

      const event: DomainEvent<StockReservationFailedPayload> = {
        eventId: uuid(),
        eventType: 'StockReservationFailed',
        aggregateId: orderId,
        aggregateType: 'inventory',
        payload: {
          orderId,
          reason: `Insufficient stock for ${failedItems.length} item(s)`,
          failedItems,
        },
        timestamp: new Date().toISOString(),
        version: 1,
      };
      await eventRepository.persist(event);
      await this.eventBus.publish(EVENT_CHANNELS.INVENTORY, event);
    } else {
      const event: DomainEvent<StockReservedPayload> = {
        eventId: uuid(),
        eventType: 'StockReserved',
        aggregateId: orderId,
        aggregateType: 'inventory',
        payload: { orderId, items: reservedItems },
        timestamp: new Date().toISOString(),
        version: 1,
      };
      await eventRepository.persist(event);
      await this.eventBus.publish(EVENT_CHANNELS.INVENTORY, event);
    }
  }

  private async handleOrderCancelled(payload: OrderCancelledPayload): Promise<void> {
    // Only release stock if order was in RESERVED or later state
    const relevantStatuses = ['RESERVED', 'PACKED'];
    if (!relevantStatuses.includes(payload.previousStatus)) return;

    const order = await orderRepository.findById(payload.orderId);
    if (!order) return;

    const items = (order as { items?: Array<{ productId: string; quantity: number }> }).items;
    if (!items || items.length === 0) return;

    const releasedItems: Array<{ productId: string; quantity: number }> = [];

    for (const item of items) {
      await inventoryRepository.releaseStock(item.productId, item.quantity);
      releasedItems.push({ productId: item.productId, quantity: item.quantity });
    }

    const event: DomainEvent<StockReleasedPayload> = {
      eventId: uuid(),
      eventType: 'StockReleased',
      aggregateId: payload.orderId,
      aggregateType: 'inventory',
      payload: { orderId: payload.orderId, items: releasedItems },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(event);
    await this.eventBus.publish(EVENT_CHANNELS.INVENTORY, event);
  }
}
