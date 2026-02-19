import { Link } from 'react-router-dom';
import { useOrders } from '@/hooks/use-orders';
import { Spinner } from '@/components/common/Spinner';
import { OrderStatusBadge } from '@/components/common/StatusBadge';
import { StatsCards } from '@/components/features/StatsCards';
import { formatCents, formatDate } from '@/utils/format';

export function DashboardPage() {
  const { data, isLoading, error } = useOrders(undefined, 1, 100);

  if (isLoading) return <Spinner />;
  if (error) return <div className="text-red-600">Error loading orders: {error.message}</div>;

  const orders = data?.data ?? [];
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-500 mt-1">Order Lifecycle System Overview</p>
      </div>

      <StatsCards orders={orders} />

      {/* Recent Orders */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Orders</h2>
          <Link to="/orders" className="text-sm text-blue-600 hover:text-blue-800">
            View all &rarr;
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
            No orders yet.{' '}
            <Link to="/orders/new" className="text-blue-600 hover:underline">
              Create your first order
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium text-gray-600">Order ID</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Customer</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="px-4 py-3 font-medium text-gray-600 text-right">Amount</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link
                        to={`/orders/${order.id}`}
                        className="text-blue-600 hover:underline font-mono text-xs"
                      >
                        {order.id.slice(0, 8)}...
                      </Link>
                    </td>
                    <td className="px-4 py-3">{order.customerName}</td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {formatCents(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
