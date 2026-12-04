import { Controller, Get, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PrismaService } from '../prisma/prisma.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private prisma: PrismaService) {}

  @Get('stats')
  async getDashboardStats() {
    const [
      totalProducts,
      totalOrders,
      pendingOrders,
      totalAppointments,
      pendingAppointments,
      newInquiries,
      totalCustomers,
      subscribersCount,
      revenueAgg,
      recentOrders,
    ] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: 'PENDING' } }),
      this.prisma.tailoringAppointment.count(),
      this.prisma.tailoringAppointment.count({ where: { status: 'PENDING' } }),
      this.prisma.contactInquiry.count({ where: { status: 'NEW' } }),
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      this.prisma.newsletterSubscriber.count(),
      this.prisma.order.aggregate({
        where: { status: { not: 'CANCELLED' } },
        _sum: { total: true },
      }),
      this.prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { items: { include: { product: true } } },
      }),
    ]);

    return {
      totalRevenue: revenueAgg._sum.total ?? 0,
      totalProducts,
      totalOrders,
      pendingOrders,
      totalAppointments,
      pendingAppointments,
      newInquiries,
      totalCustomers,
      subscribersCount,
      recentOrders,
    };
  }
}
