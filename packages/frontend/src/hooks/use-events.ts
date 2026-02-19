import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import type { Event } from '@/types';

export function useOrderEvents(orderId: string, autoRefetch = false) {
  return useQuery({
    queryKey: ['events', orderId],
    queryFn: async () => {
      const { data } = await api.get<Event[]>(`/orders/${orderId}/events`);
      return data;
    },
    enabled: !!orderId,
    refetchInterval: autoRefetch ? 2000 : false,
  });
}
