import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { AppointmentStatus, ServiceType } from '@prisma/client';

export class CreateAppointmentDto {
  @IsString()
  fullName: string;

  @IsEmail()
  email: string;

  @IsString()
  phone: string;

  @IsEnum(ServiceType)
  serviceType: ServiceType;

  @IsOptional()
  @IsString()
  locationType?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsDateString()
  preferredDate: string;

  @IsString()
  preferredTime: string;

  @IsString()
  garmentType: string;

  @IsOptional()
  @IsString()
  fabricPreference?: string;

  @IsOptional()
  @IsObject()
  measurementsJson?: Record<string, any>;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateAppointmentStatusDto {
  @IsEnum(AppointmentStatus)
  status: AppointmentStatus;
}
