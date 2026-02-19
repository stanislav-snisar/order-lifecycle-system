import { clsx } from 'clsx';
import type { OrderStatus } from '@/types';
import { ORDER_STATUS_FLOW, orderStatusLabel } from '@/utils/format';

interface OrderTimelineProps {
  currentStatus: OrderStatus;
}

export function OrderTimeline({ currentStatus }: OrderTimelineProps) {
  const isFailed = currentStatus === 'PAYMENT_FAILED' || currentStatus === 'CANCELLED';
  const currentIndex = ORDER_STATUS_FLOW.indexOf(currentStatus);

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Order Progress</h3>

      {isFailed ? (
        <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">
          <span className="text-red-500 text-lg">&#x2716;</span>
          <span className="font-medium text-red-700">{orderStatusLabel(currentStatus)}</span>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          {ORDER_STATUS_FLOW.map((status, idx) => {
            const isCompleted = idx <= currentIndex;
            const isCurrent = idx === currentIndex;

            return (
              <div key={status} className="flex items-center flex-1 last:flex-none">
                {/* Circle */}
                <div className="flex flex-col items-center">
                  <div
                    className={clsx(
                      'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 shrink-0',
                      isCurrent
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : isCompleted
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'bg-white border-gray-300 text-gray-400'
                    )}
                  >
                    {isCompleted && !isCurrent ? '✓' : idx + 1}
                  </div>
                  <span
                    className={clsx(
                      'text-[10px] mt-1 whitespace-nowrap',
                      isCurrent ? 'text-blue-600 font-semibold' : isCompleted ? 'text-green-600' : 'text-gray-400'
                    )}
                  >
                    {orderStatusLabel(status)}
                  </span>
                </div>

                {/* Connector line */}
                {idx < ORDER_STATUS_FLOW.length - 1 && (
                  <div
                    className={clsx(
                      'h-0.5 flex-1 mx-1 mt-[-16px]',
                      idx < currentIndex ? 'bg-green-400' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
