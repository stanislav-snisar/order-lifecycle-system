import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PRODUCTS = [
  { productId: 'LAPTOP-001', productName: 'MacBook Pro 14"', stock: 50 },
  { productId: 'LAPTOP-002', productName: 'ThinkPad X1 Carbon', stock: 30 },
  { productId: 'PHONE-001', productName: 'iPhone 16 Pro', stock: 100 },
  { productId: 'PHONE-002', productName: 'Samsung Galaxy S25', stock: 80 },
  { productId: 'TABLET-001', productName: 'iPad Air M2', stock: 40 },
  { productId: 'MONITOR-001', productName: 'Dell UltraSharp 27"', stock: 25 },
  { productId: 'KEYBOARD-001', productName: 'Keychron K2 Pro', stock: 200 },
  { productId: 'MOUSE-001', productName: 'Logitech MX Master 3S', stock: 150 },
  { productId: 'HEADSET-001', productName: 'Sony WH-1000XM5', stock: 60 },
  { productId: 'CHARGER-001', productName: 'Anker 100W USB-C Charger', stock: 300 },
];

async function main() {
  console.log('Seeding inventory...');

  for (const product of PRODUCTS) {
    await prisma.inventoryItem.upsert({
      where: { productId: product.productId },
      update: { stock: product.stock, productName: product.productName },
      create: {
        productId: product.productId,
        productName: product.productName,
        stock: product.stock,
        reservedStock: 0,
      },
    });
    console.log(`  ✓ ${product.productName} (${product.stock} units)`);
  }

  console.log(`\n✅ Seeded ${PRODUCTS.length} inventory items`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
