import type { components } from '@app/openapi';

// Entity types
export type Order = components['schemas']['Order'];
export type OrderItem = components['schemas']['OrderItem'];
export type Payment = components['schemas']['Payment'];
export type Shipment = components['schemas']['Shipment'];
export type InventoryItem = components['schemas']['InventoryItem'];
export type Event = components['schemas']['Event'];

// Enum types
export type OrderStatus = components['schemas']['OrderStatus'];
export type PaymentStatus = components['schemas']['PaymentStatus'];
export type ShipmentStatus = components['schemas']['ShipmentStatus'];

// Request types
export type CreateOrderRequest = components['schemas']['CreateOrderRequest'];
export type CreateOrderItemRequest = components['schemas']['CreateOrderItemRequest'];
export type PayOrderRequest = components['schemas']['PayOrderRequest'];

// Response types
export type OrderResponse = components['schemas']['OrderResponse'];
export type OrderDetailResponse = components['schemas']['OrderDetailResponse'];
export type OrderListResponse = components['schemas']['OrderListResponse'];
export type EventListResponse = components['schemas']['EventListResponse'];
export type InventoryListResponse = components['schemas']['InventoryListResponse'];
export type Pagination = components['schemas']['Pagination'];
export type ErrorResponse = components['schemas']['ErrorResponse'];

// Order detail with related entities
export type OrderDetail = OrderDetailResponse['data'];
