import { useState } from 'react';
import { clsx } from 'clsx';
import type { Event } from '@/types';
import { formatDate } from '@/utils/format';

interface EventListProps {
  events: Event[];
}

const AGGREGATE_COLORS: Record<string, string> = {
  order: 'bg-blue-100 text-blue-700',
  payment: 'bg-green-100 text-green-700',
  inventory: 'bg-purple-100 text-purple-700',
  shipment: 'bg-orange-100 text-orange-700',
};

export function EventList({ events }: EventListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-lg border p-6 text-center text-gray-500">
        No events recorded yet.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border divide-y">
      {events.map((event) => (
        <div key={event.id} className="px-4 py-3">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => setExpandedId(expandedId === event.id ? null : event.id)}
          >
            <span
              className={clsx(
                'px-2 py-0.5 rounded text-xs font-medium shrink-0',
                AGGREGATE_COLORS[event.aggregateType] ?? 'bg-gray-100 text-gray-700'
              )}
            >
              {event.aggregateType}
            </span>
            <span className="font-medium text-sm">{event.eventType}</span>
            <span className="text-xs text-gray-400 ml-auto shrink-0">
              v{event.version} &middot; {formatDate(event.createdAt)}
            </span>
            <span className="text-gray-400 text-xs">
              {expandedId === event.id ? '▾' : '▸'}
            </span>
          </div>

          {expandedId === event.id && (
            <pre className="mt-2 p-3 bg-gray-50 rounded text-xs overflow-x-auto text-gray-700">
              {JSON.stringify(event.payload, null, 2)}
            </pre>
          )}
        </div>
      ))}
    </div>
  );
}
