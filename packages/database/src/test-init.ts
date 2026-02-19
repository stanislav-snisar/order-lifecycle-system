#!/usr/bin/env node
/**
 * Database Initialization Test (PostgreSQL + Prisma)
 *
 * Verifies:
 * 1. Database connection works
 * 2. Basic CRUD operations on orders
 * 3. Event persistence
 *
 * Prerequisites: PostgreSQL running (docker compose up -d)
 * Run with: pnpm test:init
 */

import { Database, OrderStatus } from './index.js';

async function testInit() {
  console.log('🧪 Testing database initialization (PostgreSQL + Prisma)...\n');

  const db = new Database();

  try {
    // Test 1: Connect
    console.log('1️⃣  Testing connection...');
    await db.init();
    console.log('✅ Database connected successfully\n');

    // Test 2: Create inventory item
    console.log('2️⃣  Testing create (InventoryItem)...');
    const item = await db.inventory.create({
      data: {
        productId: 'test-product-001',
        productName: 'Test Widget',
        stock: 100,
        reservedStock: 0,
      },
    });
    console.log(`✅ Created inventory item: ${item.id}\n`);

    // Test 3: Create order with items
    console.log('3️⃣  Testing create (Order + OrderItems)...');
    const order = await db.orders.create({
      data: {
        customerName: 'Test Customer',
        customerEmail: 'test@example.com',
        totalAmount: 2999,
        status: OrderStatus.CREATED,
        items: {
          create: [
            {
              productId: 'test-product-001',
              productName: 'Test Widget',
              quantity: 1,
              unitPrice: 2999,
              totalPrice: 2999,
            },
          ],
        },
      },
      include: { items: true },
    });
    console.log(`✅ Created order: ${order.id} with ${order.items.length} item(s)\n`);

    // Test 4: Read
    console.log('4️⃣  Testing read (Order)...');
    const found = await db.orders.findUnique({
      where: { id: order.id },
      include: { items: true },
    });
    if (!found) throw new Error('Order not found');
    console.log(`✅ Read order: ${found.id}, status: ${found.status}\n`);

    // Test 5: Create event
    console.log('5️⃣  Testing create (Event)...');
    const event = await db.events.create({
      data: {
        aggregateType: 'order',
        aggregateId: order.id,
        eventType: 'OrderCreated',
        payload: {
          orderId: order.id,
          customerName: order.customerName,
          totalAmount: order.totalAmount,
        },
      },
    });
    console.log(`✅ Created event: ${event.eventType} (${event.id})\n`);

    // Test 6: Delete (cleanup)
    console.log('6️⃣  Testing delete (cleanup)...');
    await db.events.delete({ where: { id: event.id } });
    await db.orders.delete({ where: { id: order.id } });
    await db.inventory.delete({ where: { id: item.id } });
    console.log('✅ Cleanup successful\n');

    console.log('✅ All database operations work!');

    await db.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database test FAILED:', error);
    console.error('\n💡 Common fixes:');
    console.error('   - Ensure PostgreSQL is running: docker compose up -d');
    console.error('   - Check DATABASE_URL in .env');
    console.error('   - Run migrations: pnpm --filter @app/database db:push');

    await db.disconnect();
    process.exit(1);
  }
}

testInit();
