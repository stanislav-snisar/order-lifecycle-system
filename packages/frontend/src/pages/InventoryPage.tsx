import { useInventory } from '@/hooks/use-inventory';
import { Spinner } from '@/components/common/Spinner';
import type { InventoryItem } from '@/types';

export function InventoryPage() {
  const { data: inventory, isLoading, error } = useInventory();

  if (isLoading) return <Spinner />;
  if (error) return <div className="text-red-600">Error: {error.message}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inventory</h1>
        <p className="text-gray-500 mt-1">Current stock levels for all products</p>
      </div>

      {!inventory || inventory.length === 0 ? (
        <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
          No inventory items found.
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-6 py-3 font-medium text-gray-600">Product</th>
                <th className="px-6 py-3 font-medium text-gray-600">Product ID</th>
                <th className="px-6 py-3 font-medium text-gray-600 text-right">Total Stock</th>
                <th className="px-6 py-3 font-medium text-gray-600 text-right">Reserved</th>
                <th className="px-6 py-3 font-medium text-gray-600 text-right">Available</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {inventory.map((item: InventoryItem) => {
                const available = item.stock - item.reservedStock;
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">{item.productName}</td>
                    <td className="px-6 py-4 text-gray-500 font-mono text-xs">{item.productId}</td>
                    <td className="px-6 py-4 text-right">{item.stock}</td>
                    <td className="px-6 py-4 text-right text-yellow-600">{item.reservedStock}</td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={
                          available <= 0
                            ? 'text-red-600 font-bold'
                            : available <= 5
                              ? 'text-yellow-600 font-medium'
                              : 'text-green-600 font-medium'
                        }
                      >
                        {available}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
