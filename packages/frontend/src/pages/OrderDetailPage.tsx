import { useParams, Link } from 'react-router-dom';
import { useOrder, useCancelOrder } from '@/hooks/use-orders';
import { useOrderEvents } from '@/hooks/use-events';
import { Spinner } from '@/components/common/Spinner';
import { OrderStatusBadge, PaymentStatusBadge, ShipmentStatusBadge } from '@/components/common/StatusBadge';
import { OrderTimeline } from '@/components/features/OrderTimeline';
import { EventList } from '@/components/features/EventList';
import { formatCents, formatDate, isCancellableStatus } from '@/utils/format';
import type { OrderItem, Payment, Shipment, OrderStatus } from '@/types';

const TRANSITIONAL_STATUSES: OrderStatus[] = [
  'CREATED', 'PAYMENT_PENDING', 'PAID', 'RESERVED', 'PACKED', 'SHIPPED',
];

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, error } = useOrder(id!);
  const isTransitional = order ? TRANSITIONAL_STATUSES.includes(order.status) : false;
  const { data: events, isLoading: eventsLoading } = useOrderEvents(id!, isTransitional);
  const cancelOrder = useCancelOrder();

  if (isLoading) return <Spinner />;
  if (error || !order) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">Order not found</p>
        <Link to="/orders" className="text-blue-600 hover:underline">
          Back to Orders
        </Link>
      </div>
    );
  }

  const handleCancel = async () => {
    if (!confirm('Cancel this order? This action cannot be undone.')) return;
    await cancelOrder.mutateAsync(id!);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link to="/orders" className="hover:text-blue-600">
              Orders
            </Link>
            <span>/</span>
            <span className="font-mono">{order.id.slice(0, 8)}...</span>
          </div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            Order Detail
            <OrderStatusBadge status={order.status} />
            {isTransitional && (
              <span className="text-xs font-normal text-gray-400 animate-pulse">auto-refreshing</span>
            )}
          </h1>
        </div>

        <div className="flex gap-2">
          {isCancellableStatus(order.status) && (
            <button
              onClick={handleCancel}
              disabled={cancelOrder.isPending}
              className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-50"
            >
              {cancelOrder.isPending ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>

      {/* Error messages */}
      {cancelOrder.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
          Cancel failed: {cancelOrder.error.message}
        </div>
      )}

      {cancelOrder.isSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
          Order cancelled successfully.
        </div>
      )}

      {/* Timeline */}
      <OrderTimeline currentStatus={order.status} />

      {/* Order Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Customer Information</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Name</dt>
              <dd className="font-medium">{order.customerName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Email</dt>
              <dd className="font-medium">{order.customerEmail}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Created</dt>
              <dd>{formatDate(order.createdAt)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Updated</dt>
              <dd>{formatDate(order.updatedAt)}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Order Summary</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Total Amount</dt>
              <dd className="text-lg font-bold">{formatCents(order.totalAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Items</dt>
              <dd>{order.items?.length ?? 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Order ID</dt>
              <dd className="font-mono text-xs">{order.id}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Items */}
      {order.items && order.items.length > 0 && (
        <div className="bg-white rounded-lg border overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h3 className="text-sm font-semibold text-gray-700">Line Items</h3>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-gray-600">Product</th>
                <th className="px-6 py-3 text-left font-medium text-gray-600">Product ID</th>
                <th className="px-6 py-3 text-right font-medium text-gray-600">Qty</th>
                <th className="px-6 py-3 text-right font-medium text-gray-600">Unit Price</th>
                <th className="px-6 py-3 text-right font-medium text-gray-600">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {order.items.map((item: OrderItem) => (
                <tr key={item.id}>
                  <td className="px-6 py-3 font-medium">{item.productName}</td>
                  <td className="px-6 py-3 text-gray-500 font-mono text-xs">{item.productId}</td>
                  <td className="px-6 py-3 text-right">{item.quantity}</td>
                  <td className="px-6 py-3 text-right font-mono">{formatCents(item.unitPrice)}</td>
                  <td className="px-6 py-3 text-right font-mono font-medium">
                    {formatCents(item.totalPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Payments */}
      {order.payments && order.payments.length > 0 && (
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Payments</h3>
          <div className="space-y-3">
            {order.payments.map((payment: Payment) => (
              <div key={payment.id} className="flex items-center justify-between text-sm border-b pb-3 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <PaymentStatusBadge status={payment.status} />
                  <span className="text-gray-500">{payment.method}</span>
                  {payment.transactionId && (
                    <span className="font-mono text-xs text-gray-400">
                      TX: {payment.transactionId.slice(0, 12)}...
                    </span>
                  )}
                </div>
                <span className="font-mono font-medium">{formatCents(payment.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shipments */}
      {order.shipments && order.shipments.length > 0 && (
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Shipments</h3>
          <div className="space-y-3">
            {order.shipments.map((shipment: Shipment) => (
              <div key={shipment.id} className="flex items-center justify-between text-sm border-b pb-3 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <ShipmentStatusBadge status={shipment.status} />
                  <span className="text-gray-500">{shipment.address}</span>
                </div>
                <div className="text-right text-xs text-gray-400">
                  {shipment.carrier && <span>{shipment.carrier}</span>}
                  {shipment.trackingNumber && (
                    <span className="font-mono ml-2">{shipment.trackingNumber}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Events */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Event History</h3>
        {eventsLoading ? <Spinner /> : <EventList events={events ?? []} />}
      </div>
    </div>
  );
}
