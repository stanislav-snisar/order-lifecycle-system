import { PrismaClient } from '@prisma/client';

export type {
  Order,
  OrderItem,
  Payment,
  Shipment,
  InventoryItem,
  Event,
} from '@prisma/client';

export {
  OrderStatus,
  PaymentStatus,
  ShipmentStatus,
} from '@prisma/client';

export type { PrismaClient } from '@prisma/client';

let prisma: PrismaClient | null = null;

export class Database {
  private client: PrismaClient;

  constructor(client?: PrismaClient) {
    if (client) {
      this.client = client;
    } else {
      if (!prisma) {
        prisma = new PrismaClient();
      }
      this.client = prisma;
    }
  }

  async init(): Promise<void> {
    await this.client.$connect();
  }

  async disconnect(): Promise<void> {
    await this.client.$disconnect();
  }

  get prisma(): PrismaClient {
    return this.client;
  }

  // ─── Orders ──────────────────────────────────────────

  get orders() {
    return this.client.order;
  }

  // ─── Order Items ─────────────────────────────────────

  get orderItems() {
    return this.client.orderItem;
  }

  // ─── Payments ────────────────────────────────────────

  get payments() {
    return this.client.payment;
  }

  // ─── Shipments ───────────────────────────────────────

  get shipments() {
    return this.client.shipment;
  }

  // ─── Inventory ───────────────────────────────────────

  get inventory() {
    return this.client.inventoryItem;
  }

  // ─── Events ──────────────────────────────────────────

  get events() {
    return this.client.event;
  }
}

export const db = new Database();
