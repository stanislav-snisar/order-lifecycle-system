// ─── Order Repository ───────────────────────────────────

import { db } from '@app/database';
import type { Order, OrderStatus } from '@app/database';

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export const orderRepository = {
  async create(input: CreateOrderInput): Promise<Order> {
    const totalAmount = input.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    return db.orders.create({
      data: {
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        totalAmount,
        items: {
          create: input.items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.quantity * item.unitPrice,
          })),
        },
      },
      include: { items: true },
    });
  },

  async findById(id: string): Promise<Order | null> {
    return db.orders.findUnique({
      where: { id },
      include: { items: true, payments: true, shipments: true },
    });
  },

  async findAll(params?: {
    status?: OrderStatus;
    limit?: number;
    offset?: number;
  }): Promise<{ orders: Order[]; total: number }> {
    const where = params?.status ? { status: params.status } : {};
    const [orders, total] = await Promise.all([
      db.orders.findMany({
        where,
        include: { items: true, payments: true, shipments: true },
        orderBy: { createdAt: 'desc' },
        take: params?.limit || 20,
        skip: params?.offset || 0,
      }),
      db.orders.count({ where }),
    ]);
    return { orders, total };
  },

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    return db.orders.update({
      where: { id },
      data: { status },
      include: { items: true, payments: true, shipments: true },
    });
  },
};
