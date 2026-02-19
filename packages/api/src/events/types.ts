// ─── Event Bus Types ─────────────────────────────────────
// Defines all domain events and their payloads for the
// Event-Driven Architecture (Redis Pub/Sub)

// ─── Channels ────────────────────────────────────────────

export const EVENT_CHANNELS = {
  ORDER: 'order.events',
  PAYMENT: 'payment.events',
  INVENTORY: 'inventory.events',
  SHIPPING: 'shipping.events',
} as const;

export type EventChannel = (typeof EVENT_CHANNELS)[keyof typeof EVENT_CHANNELS];

// ─── Base Event ──────────────────────────────────────────

export interface DomainEvent<T = unknown> {
  eventId: string;
  eventType: string;
  aggregateId: string;
  aggregateType: 'order' | 'payment' | 'inventory' | 'shipment';
  payload: T;
  timestamp: string; // ISO-8601
  version: number;
}

// ─── Order Events ────────────────────────────────────────

export interface OrderCreatedPayload {
  orderId: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }>;
  totalAmount: number;
  shippingAddress?: string;
}

export interface OrderCancelledPayload {
  orderId: string;
  reason?: string;
  previousStatus: string;
}

export interface OrderStatusChangedPayload {
  orderId: string;
  previousStatus: string;
  newStatus: string;
}

export type OrderEvent =
  | DomainEvent<OrderCreatedPayload> & { eventType: 'OrderCreated' }
  | DomainEvent<OrderCancelledPayload> & { eventType: 'OrderCancelled' }
  | DomainEvent<OrderStatusChangedPayload> & { eventType: 'OrderStatusChanged' };

// ─── Payment Events ──────────────────────────────────────

export interface PaymentRequestedPayload {
  orderId: string;
  amount: number;
  method: string;
}

export interface PaymentAuthorizedPayload {
  orderId: string;
  paymentId: string;
  transactionId: string;
  amount: number;
}

export interface PaymentFailedPayload {
  orderId: string;
  paymentId: string;
  reason: string;
}

export interface PaymentCapturedPayload {
  orderId: string;
  paymentId: string;
  transactionId: string;
  amount: number;
}

export interface PaymentRefundedPayload {
  orderId: string;
  paymentId: string;
  amount: number;
}

export type PaymentEvent =
  | DomainEvent<PaymentRequestedPayload> & { eventType: 'PaymentRequested' }
  | DomainEvent<PaymentAuthorizedPayload> & { eventType: 'PaymentAuthorized' }
  | DomainEvent<PaymentFailedPayload> & { eventType: 'PaymentFailed' }
  | DomainEvent<PaymentCapturedPayload> & { eventType: 'PaymentCaptured' }
  | DomainEvent<PaymentRefundedPayload> & { eventType: 'PaymentRefunded' };

// ─── Inventory Events ────────────────────────────────────

export interface StockReservedPayload {
  orderId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

export interface StockReservationFailedPayload {
  orderId: string;
  reason: string;
  failedItems: Array<{
    productId: string;
    requestedQuantity: number;
    availableStock: number;
  }>;
}

export interface StockReleasedPayload {
  orderId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

export type InventoryEvent =
  | DomainEvent<StockReservedPayload> & { eventType: 'StockReserved' }
  | DomainEvent<StockReservationFailedPayload> & { eventType: 'StockReservationFailed' }
  | DomainEvent<StockReleasedPayload> & { eventType: 'StockReleased' };

// ─── Shipping Events ─────────────────────────────────────

export interface ShipmentCreatedPayload {
  orderId: string;
  shipmentId: string;
  address: string;
}

export interface OrderPackedPayload {
  orderId: string;
  shipmentId: string;
}

export interface OrderShippedPayload {
  orderId: string;
  shipmentId: string;
  trackingNumber: string;
  carrier: string;
}

export interface OrderDeliveredPayload {
  orderId: string;
  shipmentId: string;
}

export type ShippingEvent =
  | DomainEvent<ShipmentCreatedPayload> & { eventType: 'ShipmentCreated' }
  | DomainEvent<OrderPackedPayload> & { eventType: 'OrderPacked' }
  | DomainEvent<OrderShippedPayload> & { eventType: 'OrderShipped' }
  | DomainEvent<OrderDeliveredPayload> & { eventType: 'OrderDelivered' };

// ─── All Events Union ────────────────────────────────────

export type AllDomainEvents = OrderEvent | PaymentEvent | InventoryEvent | ShippingEvent;

// ─── Event Type Strings ──────────────────────────────────

export const ORDER_EVENTS = [
  'OrderCreated',
  'OrderCancelled',
  'OrderStatusChanged',
] as const;

export const PAYMENT_EVENTS = [
  'PaymentRequested',
  'PaymentAuthorized',
  'PaymentFailed',
  'PaymentCaptured',
  'PaymentRefunded',
] as const;

export const INVENTORY_EVENTS = [
  'StockReserved',
  'StockReservationFailed',
  'StockReleased',
] as const;

export const SHIPPING_EVENTS = [
  'ShipmentCreated',
  'OrderPacked',
  'OrderShipped',
  'OrderDelivered',
] as const;
