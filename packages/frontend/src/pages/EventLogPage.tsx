import { useState } from 'react';
import { useOrders } from '@/hooks/use-orders';
import { useOrderEvents } from '@/hooks/use-events';
import { Spinner } from '@/components/common/Spinner';
import { EventList } from '@/components/features/EventList';
import type { Order } from '@/types';

export function EventLogPage() {
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const { data: ordersData, isLoading: ordersLoading } = useOrders(undefined, 1, 100);
  const { data: events, isLoading: eventsLoading } = useOrderEvents(selectedOrderId);

  const orders = ordersData?.data ?? [];

  // Show all events from most recent order if none selected
  const displayOrderId = selectedOrderId || (orders.length > 0 ? orders[0].id : '');
  const { data: displayEvents, isLoading: displayEventsLoading } = useOrderEvents(displayOrderId);

  const shownEvents = selectedOrderId ? events : displayEvents;
  const loading = selectedOrderId ? eventsLoading : displayEventsLoading;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Event Log</h1>
        <p className="text-gray-500 mt-1">Chronological event history per order</p>
      </div>

      {/* Order Selector */}
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700">Order:</label>
        {ordersLoading ? (
          <span className="text-sm text-gray-400">Loading orders...</span>
        ) : (
          <select
            value={selectedOrderId || displayOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
            className="border rounded-md px-3 py-2 text-sm bg-white min-w-[300px]"
          >
            {orders.length === 0 && <option value="">No orders</option>}
            {orders.map((order: Order) => (
              <option key={order.id} value={order.id}>
                {order.id.slice(0, 8)}... — {order.customerName} ({order.status})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Events */}
      {loading ? (
        <Spinner />
      ) : !displayOrderId ? (
        <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
          No orders available. Create an order first to see events.
        </div>
      ) : (
        <EventList events={shownEvents ?? []} />
      )}
    </div>
  );
}
