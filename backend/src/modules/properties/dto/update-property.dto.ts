import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ListingType, PropertyStatus, PropertyType } from '../schemas/property.schema';

class LocationDto {
  @IsOptional() @IsString() @MaxLength(80) city?: string;
  @IsOptional() @IsString() @MaxLength(80) district?: string;
  @IsOptional() @IsString() @MaxLength(80) khoroo?: string;
  @IsOptional() @IsString() @MaxLength(200) address?: string;
  @IsOptional() @IsArray() coordinates?: [number, number];
}

class ImageDto {
  @IsString() url: string;
  @IsOptional() @IsString() caption?: string;
  @IsOptional() @IsBoolean() isCover?: boolean;
  @IsOptional() @IsInt() order?: number;
}

export class UpdatePropertyDto {
  @IsOptional() @IsString() @MaxLength(200) title?: string;
  @IsOptional() @IsString() @MaxLength(5000) description?: string;
  @IsOptional() @IsEnum(PropertyType) propertyType?: PropertyType;
  @IsOptional() @IsEnum(ListingType) listingType?: ListingType;
  @IsOptional() @IsEnum(PropertyStatus) status?: PropertyStatus;
  @IsOptional() @IsNumber() @Min(0) price?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsNumber() @Min(0) area?: number;
  @IsOptional() @IsInt() @Min(0) rooms?: number;
  @IsOptional() @IsInt() @Min(0) bathrooms?: number;
  @IsOptional() @IsInt() @Min(0) floor?: number;
  @IsOptional() @IsInt() @Min(0) totalFloors?: number;
  @IsOptional() @IsInt() yearBuilt?: number;
  @IsOptional() @IsString() @MaxLength(80) floorMaterial?: string;
  @IsOptional() @IsBoolean() balcony?: boolean;
  @IsOptional() @IsBoolean() garage?: boolean;
  @IsOptional() @IsString() @MaxLength(80) windowType?: string;
  @IsOptional() @IsString() @MaxLength(80) doorType?: string;
  @IsOptional() @IsString() @MaxLength(200) paymentTerms?: string;
  @IsOptional() @IsInt() @Min(0) windowCount?: number;
  @IsOptional() @IsString() @MaxLength(80) constructionStatus?: string;
  @IsOptional() @IsBoolean() hasElevator?: boolean;
  @IsOptional() @IsArray() @ArrayMaxSize(40) amenities?: string[];
  @IsOptional() @ValidateNested() @Type(() => LocationDto) location?: LocationDto;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ImageDto) @ArrayMaxSize(40)
  images?: ImageDto[];
  @IsOptional() @IsBoolean() isFeatured?: boolean;
}
