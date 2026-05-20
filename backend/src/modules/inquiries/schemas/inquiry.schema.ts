import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type InquiryDocument = HydratedDocument<Inquiry>;

export enum InquiryStatus {
  NEW = 'new',
  OPEN = 'open',
  REPLIED = 'replied',
  CLOSED = 'closed',
}

export const INQUIRY_STATUS_LABELS_MN: Record<InquiryStatus, string> = {
  [InquiryStatus.NEW]: 'Шинэ',
  [InquiryStatus.OPEN]: 'Нээлттэй',
  [InquiryStatus.REPLIED]: 'Хариулсан',
  [InquiryStatus.CLOSED]: 'Хаасан',
};

@Schema({ timestamps: true, collection: 'inquiries' })
export class Inquiry {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Property', required: true, index: true })
  property: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  agent: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  user?: Types.ObjectId;

  @Prop({ required: true, trim: true }) fullName: string;
  @Prop({ trim: true }) email?: string;
  @Prop({ trim: true }) phone?: string;
  @Prop({ required: true, trim: true, maxlength: 2000 }) message: string;

  @Prop({ type: String, enum: InquiryStatus, default: InquiryStatus.NEW, index: true })
  status: InquiryStatus;

  @Prop() respondedAt?: Date;
  @Prop({ maxlength: 2000 }) response?: string;

  @Prop({ type: Date, default: null, index: true }) deletedAt?: Date | null;
  createdAt!: Date;
  updatedAt!: Date;
}

export const InquirySchema = SchemaFactory.createForClass(Inquiry);
InquirySchema.index({ agent: 1, status: 1, createdAt: -1 });
