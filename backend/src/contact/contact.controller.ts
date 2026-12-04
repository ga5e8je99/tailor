import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ContactService } from './contact.service';
import {
  CreateContactDto,
  SubscribeNewsletterDto,
  UpdateInquiryStatusDto,
} from './dto/contact.dto';

@Controller('contact')
export class ContactController {
  constructor(private contactService: ContactService) {}

  @Post()
  createInquiry(@Body() dto: CreateContactDto) {
    return this.contactService.createInquiry(dto);
  }

  @Post('newsletter')
  subscribeNewsletter(@Body() dto: SubscribeNewsletterDto) {
    return this.contactService.subscribeNewsletter(dto.email);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('inquiries')
  getAllInquiries() {
    return this.contactService.findAllInquiries();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('inquiries/:id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateInquiryStatusDto,
  ) {
    return this.contactService.updateInquiryStatus(id, dto.status);
  }
}
