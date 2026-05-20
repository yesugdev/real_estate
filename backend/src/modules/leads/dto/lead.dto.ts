import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { LeadStage } from '../schemas/lead.schema';

export class CreateLeadDto {
  @IsString() @MaxLength(120) fullName: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsEnum(LeadStage) stage?: LeadStage;
  @IsOptional() @IsString() property?: string;
  @IsOptional() @IsString() source?: string;
  @IsOptional() @IsNumber() @Min(0) budget?: number;
  @IsOptional() @IsString() preference?: string;
  @IsOptional() @IsDateString() nextFollowUpAt?: string;
}

export class UpdateLeadDto {
  @IsOptional() @IsString() @MaxLength(120) fullName?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEnum(LeadStage) stage?: LeadStage;
  @IsOptional() @IsString() property?: string;
  @IsOptional() @IsNumber() @Min(0) budget?: number;
  @IsOptional() @IsString() preference?: string;
  @IsOptional() @IsDateString() nextFollowUpAt?: string;
}

export class AddNoteDto {
  @IsString() @MaxLength(2000) text: string;
}

export class QueryLeadsDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number = 20;
  @IsOptional() @IsString() sort?: string;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsEnum(LeadStage) stage?: LeadStage;
}
