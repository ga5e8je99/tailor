import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  UpdateProfileDto,
  UpsertMeasurementsDto,
} from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        address: true,
        city: true,
        role: true,
        measurements: true,
      },
    });
  }

  async upsertMeasurements(userId: string, dto: UpsertMeasurementsDto) {
    return this.prisma.measurementProfile.upsert({
      where: { userId },
      create: {
        userId,
        ...dto,
      },
      update: dto,
    });
  }

  async getMeasurements(userId: string) {
    return this.prisma.measurementProfile.findUnique({
      where: { userId },
    });
  }
}
