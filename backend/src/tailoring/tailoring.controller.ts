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
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import {
  CreateAppointmentDto,
  UpdateAppointmentStatusDto,
} from './dto/tailoring.dto';
import { TailoringService } from './tailoring.service';

@Controller('tailoring')
export class TailoringController {
  constructor(private tailoringService: TailoringService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Post('appointments')
  createAppointment(
    @Body() dto: CreateAppointmentDto,
    @CurrentUser('id') userId?: string,
  ) {
    return this.tailoringService.create(dto, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('appointments/my')
  getMyAppointments(@CurrentUser('id') userId: string) {
    return this.tailoringService.findMine(userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('appointments')
  getAllAppointments() {
    return this.tailoringService.findAllAdmin();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('appointments/:id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.tailoringService.updateStatus(id, dto.status);
  }
}
