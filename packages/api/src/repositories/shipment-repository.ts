// ─── Shipment Repository ────────────────────────────────

import { db } from '@app/database';
import type { Shipment, ShipmentStatus } from '@app/database';

export const shipmentRepository = {
  async create(data: {
    orderId: string;
    address: string;
  }): Promise<Shipment> {
    return db.shipments.create({
      data: {
        orderId: data.orderId,
        address: data.address,
      },
    });
  },

  async findByOrderId(orderId: string): Promise<Shipment[]> {
    return db.shipments.findMany({
      where: { orderId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async updateStatus(
    id: string,
    status: ShipmentStatus,
    extra?: { trackingNumber?: string; carrier?: string },
  ): Promise<Shipment> {
    return db.shipments.update({
      where: { id },
      data: { status, ...extra },
    });
  },
};
