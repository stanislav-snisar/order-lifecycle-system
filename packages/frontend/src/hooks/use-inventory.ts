import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import type { InventoryItem } from '@/types';

export function useInventory() {
  return useQuery({
    queryKey: ['inventory'],
    queryFn: async () => {
      const { data } = await api.get<InventoryItem[]>('/inventory');
      return data;
    },
  });
}
