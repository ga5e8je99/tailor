import { Body, Controller, Get, Patch, Put, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  UpdateProfileDto,
  UpsertMeasurementsDto,
} from './dto/update-profile.dto';
import { UsersService } from './users.service';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Patch('profile')
  updateProfile(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(userId, dto);
  }

  @Get('measurements')
  getMeasurements(@CurrentUser('id') userId: string) {
    return this.usersService.getMeasurements(userId);
  }

  @Put('measurements')
  upsertMeasurements(
    @CurrentUser('id') userId: string,
    @Body() dto: UpsertMeasurementsDto,
  ) {
    return this.usersService.upsertMeasurements(userId, dto);
  }
}
