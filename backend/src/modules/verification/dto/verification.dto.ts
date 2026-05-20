import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class SubmitVerificationDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  licenseNumber: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  agencyName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  message?: string;

  @IsOptional()
  @IsString()
  idCardUrl?: string;
}

export class ReviewVerificationDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  adminNote?: string;
}
