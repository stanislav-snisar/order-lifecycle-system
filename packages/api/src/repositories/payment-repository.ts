// ─── Payment Repository ─────────────────────────────────

import { db } from '@app/database';
import type { Payment, PaymentStatus } from '@app/database';

export const paymentRepository = {
  async create(data: {
    orderId: string;
    amount: number;
    method?: string;
  }): Promise<Payment> {
    return db.payments.create({
      data: {
        orderId: data.orderId,
        amount: data.amount,
        method: data.method || 'credit_card',
      },
    });
  },

  async findByOrderId(orderId: string): Promise<Payment[]> {
    return db.payments.findMany({
      where: { orderId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async updateStatus(
    id: string,
    status: PaymentStatus,
    transactionId?: string,
  ): Promise<Payment> {
    return db.payments.update({
      where: { id },
      data: { status, ...(transactionId ? { transactionId } : {}) },
    });
  },
};
