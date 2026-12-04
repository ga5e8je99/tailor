import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateOrderDto, userId?: string) {
    const productIds = dto.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length === 0) {
      throw new BadRequestException('لم يتم العثور على المنتجات المطلوبة');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;

    const orderItemsData = dto.items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new BadRequestException(`المنتج غير متاح: ${item.productId}`);
      }
      const unitPrice = product.salePrice ?? product.price;
      subtotal += unitPrice * item.quantity;
      return {
        productId: product.id,
        quantity: item.quantity,
        unitPrice,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        customNotes: item.customNotes,
      };
    });

    // Support MEGA10 promo code from the banner ("MEGA SALE Take 10% OFF")
    const code = dto.promoCode?.trim().toUpperCase();
    const discount = code === 'MEGA10' || code === 'TAILOR10' ? Math.round(subtotal * 0.1) : 0;
    const total = Math.max(0, subtotal - discount);
    const orderNumber = `TLR-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    return this.prisma.order.create({
      data: {
        orderNumber,
        userId: userId ?? null,
        customerName: dto.customerName,
        customerEmail: dto.customerEmail,
        customerPhone: dto.customerPhone,
        shippingAddress: dto.shippingAddress,
        city: dto.city,
        notes: dto.notes,
        paymentMethod: dto.paymentMethod ?? 'CASH_ON_DELIVERY',
        subtotal,
        discount,
        total,
        promoCode: discount > 0 ? code : null,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: { product: true },
        },
      },
    });
  }

  async findMyOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.order.findMany({
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: OrderStatus) {
    const existing = await this.prisma.order.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('الطلب غير موجود');
    }
    return this.prisma.order.update({
      where: { id },
      data: { status },
      include: {
        items: { include: { product: true } },
      },
    });
  }
}
