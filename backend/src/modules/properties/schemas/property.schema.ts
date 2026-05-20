import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PropertyDocument = HydratedDocument<Property>;

export enum PropertyType {
  APARTMENT = 'apartment',
  HOUSE = 'house',
  OFFICE = 'office',
  LAND = 'land',
  COMMERCIAL = 'commercial',
  WAREHOUSE = 'warehouse',
}

export enum ListingType {
  SALE = 'sale',
  RENT = 'rent',
}

export enum PropertyStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  ACTIVE = 'active',
  RESERVED = 'reserved',
  SOLD = 'sold',
  RENTED = 'rented',
  REJECTED = 'rejected',
  ARCHIVED = 'archived',
}

export const PROPERTY_TYPE_LABELS_MN: Record<PropertyType, string> = {
  [PropertyType.APARTMENT]: 'Орон сууц',
  [PropertyType.HOUSE]: 'Хувийн орон сууц',
  [PropertyType.OFFICE]: 'Оффис',
  [PropertyType.LAND]: 'Газар',
  [PropertyType.COMMERCIAL]: 'Үйлчилгээний талбай',
  [PropertyType.WAREHOUSE]: 'Агуулах',
};

@Schema({ _id: false })
export class PropertyLocation {
  @Prop({ required: true }) city: string;
  @Prop() district?: string;
  @Prop() khoroo?: string;
  @Prop() address?: string;
  @Prop({ type: [Number], index: '2dsphere' }) coordinates?: [number, number];
}
const PropertyLocationSchema = SchemaFactory.createForClass(PropertyLocation);

@Schema({ _id: false })
export class PropertyImage {
  @Prop({ required: true }) url: string;
  @Prop() caption?: string;
  @Prop({ default: false }) isCover: boolean;
  @Prop({ default: 0 }) order: number;
}
const PropertyImageSchema = SchemaFactory.createForClass(PropertyImage);

@Schema({ timestamps: true, collection: 'properties' })
export class Property {
  _id: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 200 })
  title: string;

  @Prop({ required: true, unique: true, index: true })
  slug: string;

  @Prop({ trim: true, maxlength: 5000 })
  description?: string;

  @Prop({ type: String, enum: PropertyType, required: true, index: true })
  propertyType: PropertyType;

  @Prop({ type: String, enum: ListingType, required: true, index: true })
  listingType: ListingType;

  @Prop({ type: String, enum: PropertyStatus, default: PropertyStatus.PENDING, index: true })
  status: PropertyStatus;

  @Prop({ required: true, min: 0, index: true })
  price: number;

  @Prop({ default: 'MNT' })
  currency: string;

  @Prop({ min: 0 })
  area?: number;

  @Prop({ min: 0, index: true })
  rooms?: number;

  @Prop({ min: 0 })
  bathrooms?: number;

  @Prop({ min: 0 })
  floor?: number;

  @Prop({ min: 0 })
  totalFloors?: number;

  @Prop()
  yearBuilt?: number;

  @Prop()
  floorMaterial?: string;       // Шал

  @Prop({ default: false })
  balcony: boolean;             // Тагт

  @Prop({ default: false })
  garage: boolean;              // Гараж

  @Prop()
  windowType?: string;          // Цонх

  @Prop()
  doorType?: string;            // Хаалга

  @Prop()
  paymentTerms?: string;        // Төлбөрийн нөхцөл

  @Prop({ min: 0 })
  windowCount?: number;         // Цонхны тоо

  @Prop()
  constructionStatus?: string;  // Барилгын явц

  @Prop({ default: false })
  hasElevator: boolean;         // Цахилгаан шат

  @Prop({ type: [String], default: [] })
  amenities: string[];

  @Prop({ type: PropertyLocationSchema, required: true })
  location: PropertyLocation;

  @Prop({ type: [PropertyImageSchema], default: [] })
  images: PropertyImage[];

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  agent: Types.ObjectId;

  @Prop({ default: false, index: true })
  isFeatured: boolean;

  @Prop({ default: 0 })
  viewCount: number;

  @Prop({ default: 0 })
  inquiryCount: number;

  @Prop({ default: 0 })
  favoriteCount: number;

  @Prop({ type: Date, default: null, index: true })
  deletedAt?: Date | null;

  createdAt!: Date;
  updatedAt!: Date;
}

export const PropertySchema = SchemaFactory.createForClass(Property);
PropertySchema.index({ title: 'text', description: 'text', 'location.city': 'text', 'location.district': 'text' });
PropertySchema.index({ listingType: 1, status: 1, deletedAt: 1, createdAt: -1 });
PropertySchema.index({ price: 1, propertyType: 1 });
PropertySchema.index({ agent: 1, status: 1 });
