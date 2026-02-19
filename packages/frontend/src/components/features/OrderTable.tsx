import { Link } from 'react-router-dom';
import type { Order } from '@/types';
import { OrderStatusBadge } from '@/components/common/StatusBadge';
import { formatCents, formatDate } from '@/utils/format';

interface OrderTableProps {
  orders: Order[];
}

export function OrderTable({ orders }: OrderTableProps) {
  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
        No orders found.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left">
          <tr>
            <th className="px-4 py-3 font-medium text-gray-600">Order ID</th>
            <th className="px-4 py-3 font-medium text-gray-600">Customer</th>
            <th className="px-4 py-3 font-medium text-gray-600">Email</th>
            <th className="px-4 py-3 font-medium text-gray-600">Status</th>
            <th className="px-4 py-3 font-medium text-gray-600 text-right">Amount</th>
            <th className="px-4 py-3 font-medium text-gray-600">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3">
                <Link
                  to={`/orders/${order.id}`}
                  className="text-blue-600 hover:underline font-mono text-xs"
                >
                  {order.id.slice(0, 8)}...
                </Link>
              </td>
              <td className="px-4 py-3 font-medium">{order.customerName}</td>
              <td className="px-4 py-3 text-gray-500">{order.customerEmail}</td>
              <td className="px-4 py-3">
                <OrderStatusBadge status={order.status} />
              </td>
              <td className="px-4 py-3 text-right font-mono">{formatCents(order.totalAmount)}</td>
              <td className="px-4 py-3 text-gray-500">{formatDate(order.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
