import { clsx } from 'clsx';
import type { OrderStatus, PaymentStatus, ShipmentStatus } from '@/types';
import {
  orderStatusLabel,
  orderStatusColor,
  paymentStatusColor,
  shipmentStatusColor,
} from '@/utils/format';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        orderStatusColor(status)
      )}
    >
      {orderStatusLabel(status)}
    </span>
  );
}

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        paymentStatusColor(status)
      )}
    >
      {status}
    </span>
  );
}

interface ShipmentStatusBadgeProps {
  status: ShipmentStatus;
}

export function ShipmentStatusBadge({ status }: ShipmentStatusBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        shipmentStatusColor(status)
      )}
    >
      {status}
    </span>
  );
}
