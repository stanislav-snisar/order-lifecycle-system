// ─── Inventory Repository ───────────────────────────────

import { db } from '@app/database';
import type { InventoryItem } from '@app/database';

export const inventoryRepository = {
  async findByProductId(productId: string): Promise<InventoryItem | null> {
    return db.inventory.findUnique({ where: { productId } });
  },

  async findAll(): Promise<InventoryItem[]> {
    return db.inventory.findMany({ orderBy: { productName: 'asc' } });
  },

  async reserveStock(
    productId: string,
    quantity: number,
  ): Promise<InventoryItem> {
    return db.prisma.$transaction(async (tx) => {
      const item = await tx.inventoryItem.findUnique({ where: { productId } });
      if (!item) throw new Error(`Product ${productId} not found in inventory`);

      const available = item.stock - item.reservedStock;
      if (available < quantity) {
        throw new Error(
          `Insufficient stock for ${productId}: requested ${quantity}, available ${available}`,
        );
      }

      return tx.inventoryItem.update({
        where: { productId },
        data: { reservedStock: { increment: quantity } },
      });
    });
  },

  async releaseStock(
    productId: string,
    quantity: number,
  ): Promise<InventoryItem> {
    return db.inventory.update({
      where: { productId },
      data: {
        reservedStock: { decrement: quantity },
      },
    });
  },

  async deductStock(
    productId: string,
    quantity: number,
  ): Promise<InventoryItem> {
    return db.inventory.update({
      where: { productId },
      data: {
        stock: { decrement: quantity },
        reservedStock: { decrement: quantity },
      },
    });
  },
};
