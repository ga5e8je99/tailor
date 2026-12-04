import { Injectable, NotFoundException } from '@nestjs/common';
import { InquiryStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto } from './dto/contact.dto';

@Injectable()
export class ContactService {
  constructor(private prisma: PrismaService) {}

  async createInquiry(dto: CreateContactDto) {
    return this.prisma.contactInquiry.create({
      data: dto,
    });
  }

  async subscribeNewsletter(email: string) {
    const cleanEmail = email.trim().toLowerCase();
    const subscriber = await this.prisma.newsletterSubscriber.upsert({
      where: { email: cleanEmail },
      update: {},
      create: { email: cleanEmail },
    });
    return {
      message: 'تم الاشتراك بنجاح! استخدم كود MEGA10 للحصول على خصم 10%',
      subscriber,
    };
  }

  async findAllInquiries() {
    return this.prisma.contactInquiry.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateInquiryStatus(id: string, status: InquiryStatus) {
    const existing = await this.prisma.contactInquiry.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('الرسالة غير موجودة');
    }
    return this.prisma.contactInquiry.update({
      where: { id },
      data: { status },
    });
  }
}
