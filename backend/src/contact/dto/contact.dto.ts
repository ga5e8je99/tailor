import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { InquiryStatus } from '@prisma/client';

export class CreateContactDto {
  @IsString()
  @MinLength(2)
  fullName: string;

  @IsEmail()
  email: string;

  @IsString()
  phone: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsString()
  @MinLength(5)
  message: string;
}

export class SubscribeNewsletterDto {
  @IsEmail()
  email: string;
}

export class UpdateInquiryStatusDto {
  @IsEnum(InquiryStatus)
  status: InquiryStatus;
}
