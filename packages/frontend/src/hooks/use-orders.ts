import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import type { Order, OrderDetail, OrderStatus } from '@/types';

interface OrderListApiResponse {
  data: Order[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export interface OrdersPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function useOrders(status?: OrderStatus, page = 1, limit = 20) {
  return useQuery({
    queryKey: ['orders', { status, page, limit }],
    queryFn: async () => {
      const offset = (page - 1) * limit;
      const params: Record<string, string | number> = { limit, offset };
      if (status) params.status = status;
      const { data } = await api.get<OrderListApiResponse>('/orders', { params });
      return {
        data: data.data,
        pagination: {
          total: data.pagination.total,
          page,
          limit,
          totalPages: Math.ceil(data.pagination.total / limit),
        } as OrdersPagination,
      };
    },
  });
}

// Statuses where the order is still being processed by the event system
const TRANSITIONAL_STATUSES: OrderStatus[] = [
  'CREATED', 'PAYMENT_PENDING', 'PAID', 'RESERVED', 'PACKED', 'SHIPPED',
];

export function useOrder(id: string) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const { data } = await api.get<OrderDetail>(`/orders/${id}`);
      return data;
    },
    enabled: !!id,
    // Auto-refetch every 2s while order is in a transitional state
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status && TRANSITIONAL_STATUSES.includes(status)) return 2000;
      return false;
    },
  });
}

export interface CreateOrderPayload {
  customerName: string;
  customerEmail: string;
  shippingAddress?: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateOrderPayload) => {
      // API returns the order object directly
      const { data } = await api.post<Order>('/orders', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<Order>(`/orders/${id}/cancel`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', id] });
    },
  });
}

export function usePayOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/orders/${id}/pay`);
      // Re-fetch the order to get updated state
      const { data } = await api.get<Order>(`/orders/${id}`);
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', id] });
    },
  });
}
