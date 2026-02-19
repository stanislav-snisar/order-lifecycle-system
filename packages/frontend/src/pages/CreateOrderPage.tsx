import { CreateOrderForm } from '@/components/features/CreateOrderForm';

export function CreateOrderPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Order</h1>
        <p className="text-gray-500 mt-1">Create a new order with line items</p>
      </div>

      <CreateOrderForm />
    </div>
  );
}
