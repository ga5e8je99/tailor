import { Injectable, NotFoundException } from '@nestjs/common';
import { AppointmentStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/tailoring.dto';

@Injectable()
export class TailoringService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateAppointmentDto, userId?: string) {
    return this.prisma.tailoringAppointment.create({
      data: {
        userId: userId ?? null,
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        serviceType: dto.serviceType,
        locationType: dto.locationType ?? 'STORE',
        address: dto.address,
        preferredDate: new Date(dto.preferredDate),
        preferredTime: dto.preferredTime,
        garmentType: dto.garmentType,
        fabricPreference: dto.fabricPreference,
        measurementsJson: dto.measurementsJson ?? undefined,
        notes: dto.notes,
      },
    });
  }

  async findMine(userId: string) {
    return this.prisma.tailoringAppointment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.tailoringAppointment.findMany({
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: AppointmentStatus) {
    const existing = await this.prisma.tailoringAppointment.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('الموعد غير موجود');
    }
    return this.prisma.tailoringAppointment.update({
      where: { id },
      data: { status },
    });
  }
}
