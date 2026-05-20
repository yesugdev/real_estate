import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type VerificationRequestDocument = HydratedDocument<VerificationRequest>;

export enum VerificationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Schema({ timestamps: true, collection: 'verification_requests' })
export class VerificationRequest {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true })
  agent: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 100 })
  licenseNumber: string;

  @Prop({ trim: true, maxlength: 200 })
  agencyName?: string;

  @Prop({ trim: true, maxlength: 2000 })
  bio?: string;

  @Prop({ trim: true, maxlength: 2000 })
  message?: string;

  @Prop()
  idCardUrl?: string;

  @Prop({ type: String, enum: VerificationStatus, default: VerificationStatus.PENDING, index: true })
  status: VerificationStatus;

  @Prop({ trim: true, maxlength: 1000 })
  adminNote?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  reviewedBy?: Types.ObjectId;

  @Prop({ type: Date })
  reviewedAt?: Date;

  createdAt!: Date;
  updatedAt!: Date;
}

export const VerificationRequestSchema = SchemaFactory.createForClass(VerificationRequest);
