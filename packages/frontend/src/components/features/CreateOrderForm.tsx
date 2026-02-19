import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useCreateOrder } from '@/hooks/use-orders';
import { useInventory } from '@/hooks/use-inventory';
import type { InventoryItem } from '@/types';

const orderItemSchema = z.object({
  productId: z.string().min(1, 'Select a product'),
  quantity: z.coerce.number().int().min(1, 'Min 1'),
});

const createOrderSchema = z.object({
  customerName: z.string().min(1, 'Name is required'),
  customerEmail: z.string().email('Invalid email'),
  shippingAddress: z.string().optional(),
  items: z.array(orderItemSchema).min(1, 'At least one item required'),
});

type CreateOrderFormData = z.infer<typeof createOrderSchema>;

export function CreateOrderForm() {
  const navigate = useNavigate();
  const createOrder = useCreateOrder();
  const { data: inventory, isLoading: inventoryLoading } = useInventory();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrderFormData>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      customerName: '',
      customerEmail: '',
      shippingAddress: '',
      items: [{ productId: '', quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  // Build a lookup map for inventory items
  const inventoryMap = new Map<string, InventoryItem>();
  inventory?.forEach((item: InventoryItem) => inventoryMap.set(item.productId, item));

  const onSubmit = async (data: CreateOrderFormData) => {
    // Enrich items with productName and unitPrice from inventory
    const enrichedItems = data.items.map((item) => {
      const inv = inventoryMap.get(item.productId);
      return {
        productId: item.productId,
        productName: inv?.productName ?? item.productId,
        quantity: item.quantity,
        // Use a default unit price (1000 cents = 10 EUR) if not available from inventory
        unitPrice: 1000,
      };
    });

    const order = await createOrder.mutateAsync({
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      shippingAddress: data.shippingAddress || undefined,
      items: enrichedItems,
    });
    navigate(`/orders/${order.id}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      {createOrder.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
          {createOrder.error.message}
        </div>
      )}

      {/* Customer Info */}
      <div className="bg-white rounded-lg border p-6 space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">Customer Information</h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input
            {...register('customerName')}
            className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="John Doe"
          />
          {errors.customerName && (
            <p className="text-red-500 text-xs mt-1">{errors.customerName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
          <input
            {...register('customerEmail')}
            type="email"
            className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="john@example.com"
          />
          {errors.customerEmail && (
            <p className="text-red-500 text-xs mt-1">{errors.customerEmail.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Shipping Address</label>
          <input
            {...register('shippingAddress')}
            className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="123 Main St, City, Country"
          />
        </div>
      </div>

      {/* Items */}
      <div className="bg-white rounded-lg border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Order Items</h3>
          <button
            type="button"
            onClick={() => append({ productId: '', quantity: 1 })}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            + Add Item
          </button>
        </div>

        {errors.items?.root && (
          <p className="text-red-500 text-xs">{errors.items.root.message}</p>
        )}

        {inventoryLoading && (
          <p className="text-sm text-gray-400">Loading products...</p>
        )}

        {!inventoryLoading && (!inventory || inventory.length === 0) && (
          <p className="text-sm text-yellow-600">
            No inventory items found. Make sure the database has been seeded with products.
          </p>
        )}

        {fields.map((field, index) => (
          <div key={field.id} className="flex items-start gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1">Product</label>
              <select
                {...register(`items.${index}.productId`)}
                className="w-full border rounded-md px-3 py-2 text-sm"
              >
                <option value="">Select product...</option>
                {inventory?.map((item: InventoryItem) => (
                  <option key={item.productId} value={item.productId}>
                    {item.productName} (Available: {item.stock - item.reservedStock})
                  </option>
                ))}
              </select>
              {errors.items?.[index]?.productId && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.items[index]?.productId?.message}
                </p>
              )}
            </div>

            <div className="w-24">
              <label className="block text-xs font-medium text-gray-500 mb-1">Quantity</label>
              <input
                {...register(`items.${index}.quantity`)}
                type="number"
                min="1"
                className="w-full border rounded-md px-3 py-2 text-sm"
              />
              {errors.items?.[index]?.quantity && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.items[index]?.quantity?.message}
                </p>
              )}
            </div>

            {fields.length > 1 && (
              <button
                type="button"
                onClick={() => remove(index)}
                className="mt-6 text-red-400 hover:text-red-600 text-sm"
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Submit */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? 'Creating...' : 'Create Order'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="px-6 py-2 border text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
