import type { OrderStatus, PaymentStatus, ShipmentStatus } from '@/types';

export function formatCents(cents: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export function formatDateShort(iso: string): string {
  return new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'short',
  }).format(new Date(iso));
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  CREATED: 'Created',
  PAYMENT_PENDING: 'Payment Pending',
  PAID: 'Paid',
  RESERVED: 'Reserved',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  PAYMENT_FAILED: 'Payment Failed',
  CANCELLED: 'Cancelled',
};

const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  CREATED: 'bg-gray-100 text-gray-800',
  PAYMENT_PENDING: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-blue-100 text-blue-800',
  RESERVED: 'bg-indigo-100 text-indigo-800',
  PACKED: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-cyan-100 text-cyan-800',
  DELIVERED: 'bg-green-100 text-green-800',
  PAYMENT_FAILED: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  AUTHORIZED: 'bg-blue-100 text-blue-800',
  CAPTURED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
};

const SHIPMENT_STATUS_COLORS: Record<ShipmentStatus, string> = {
  CREATED: 'bg-gray-100 text-gray-800',
  PACKED: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-cyan-100 text-cyan-800',
  IN_TRANSIT: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-green-100 text-green-800',
};

export function orderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_LABELS[status] ?? status;
}

export function orderStatusColor(status: OrderStatus): string {
  return ORDER_STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-800';
}

export function paymentStatusColor(status: PaymentStatus): string {
  return PAYMENT_STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-800';
}

export function shipmentStatusColor(status: ShipmentStatus): string {
  return SHIPMENT_STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-800';
}

// Order status flow for timeline
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'CREATED',
  'PAYMENT_PENDING',
  'PAID',
  'RESERVED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
];

export function isCancellableStatus(status: OrderStatus): boolean {
  return ['CREATED', 'PAYMENT_PENDING', 'PAID', 'RESERVED'].includes(status);
}

export function isPayableStatus(status: OrderStatus): boolean {
  return status === 'PAYMENT_PENDING';
}
