import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';
import { seedDatabase } from './seed/seed';

export async function createApp(): Promise<INestApplication> {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set. Refusing to start without it.');
  }
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: true, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // First deploy only: when SEED_ON_FIRST_RUN=1 and the database has no users,
  // load the sample catalog and create the admin from SEED_ADMIN_PASSWORD.
  if (process.env.SEED_ON_FIRST_RUN === '1') {
    const prisma = app.get(PrismaService);
    if ((await prisma.user.count()) === 0) {
      const adminPassword = process.env.SEED_ADMIN_PASSWORD;
      if (!adminPassword || adminPassword.length < 12) {
        throw new Error('SEED_ADMIN_PASSWORD (12+ chars) is required for the first-run seed.');
      }
      await seedDatabase(prisma, {
        adminPassword,
        customerPassword: process.env.SEED_CUSTOMER_PASSWORD,
        reset: false,
      });
    }
  }
  return app;
}
