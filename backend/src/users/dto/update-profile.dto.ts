import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  city?: string;
}

export class UpsertMeasurementsDto {
  @IsOptional()
  @IsNumber()
  neck?: number;

  @IsOptional()
  @IsNumber()
  chest?: number;

  @IsOptional()
  @IsNumber()
  waist?: number;

  @IsOptional()
  @IsNumber()
  hips?: number;

  @IsOptional()
  @IsNumber()
  shoulder?: number;

  @IsOptional()
  @IsNumber()
  sleeveLength?: number;

  @IsOptional()
  @IsNumber()
  jacketLength?: number;

  @IsOptional()
  @IsNumber()
  trouserLength?: number;

  @IsOptional()
  @IsNumber()
  height?: number;

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsString()
  fitPreference?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
