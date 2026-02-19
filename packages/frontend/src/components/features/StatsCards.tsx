import type { Order } from '@/types';
import { formatCents } from '@/utils/format';

interface StatsCardsProps {
  orders: Order[];
}

export function StatsCards({ orders }: StatsCardsProps) {
  const total = orders.length;
  const delivered = orders.filter((o) => o.status === 'DELIVERED').length;
  const inProgress = orders.filter((o) =>
    ['PAYMENT_PENDING', 'PAID', 'RESERVED', 'PACKED', 'SHIPPED'].includes(o.status)
  ).length;
  const failed = orders.filter((o) =>
    ['PAYMENT_FAILED', 'CANCELLED'].includes(o.status)
  ).length;
  const revenue = orders
    .filter((o) => !['PAYMENT_FAILED', 'CANCELLED'].includes(o.status))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const cards = [
    { label: 'Total Orders', value: total.toString(), color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { label: 'In Progress', value: inProgress.toString(), color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    { label: 'Delivered', value: delivered.toString(), color: 'bg-green-50 text-green-700 border-green-200' },
    { label: 'Failed / Cancelled', value: failed.toString(), color: 'bg-red-50 text-red-700 border-red-200' },
    { label: 'Revenue', value: formatCents(revenue), color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-lg border p-4 ${card.color}`}
        >
          <p className="text-sm font-medium opacity-80">{card.label}</p>
          <p className="text-2xl font-bold mt-1">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
