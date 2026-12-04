import { PrismaClient } from '@prisma/client';
import { seedDatabase } from '../src/seed/seed';

// Local seeding. WARNING: this deletes all existing data first.
// SEED_ADMIN_PASSWORD is required, there is no built-in admin password.
const prisma = new PrismaClient();

const adminPassword = process.env.SEED_ADMIN_PASSWORD;
if (!adminPassword || adminPassword.length < 12) {
  console.error('Set SEED_ADMIN_PASSWORD (at least 12 characters) before seeding.');
  process.exit(1);
}

seedDatabase(prisma, { adminPassword, customerPassword: process.env.SEED_CUSTOMER_PASSWORD, reset: true })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
