import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type LeadDocument = HydratedDocument<Lead>;

export enum LeadStage {
  NEW = 'new',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  VIEWING = 'viewing',
  NEGOTIATION = 'negotiation',
  CLOSED_WON = 'closed_won',
  CLOSED_LOST = 'closed_lost',
}

export const LEAD_STAGE_LABELS_MN: Record<LeadStage, string> = {
  [LeadStage.NEW]: 'Шинэ',
  [LeadStage.CONTACTED]: 'Холбогдсон',
  [LeadStage.QUALIFIED]: 'Шалгарсан',
  [LeadStage.VIEWING]: 'Үзэлт',
  [LeadStage.NEGOTIATION]: 'Хэлэлцээр',
  [LeadStage.CLOSED_WON]: 'Хаасан — амжилттай',
  [LeadStage.CLOSED_LOST]: 'Хаасан — амжилтгүй',
};

@Schema({ _id: false })
export class LeadNote {
  @Prop({ required: true }) text: string;
  @Prop({ type: Types.ObjectId, ref: 'User' }) author?: Types.ObjectId;
  @Prop({ default: () => new Date() }) createdAt: Date;
}
const LeadNoteSchema = SchemaFactory.createForClass(LeadNote);

@Schema({ timestamps: true, collection: 'leads' })
export class Lead {
  _id: Types.ObjectId;

  @Prop({ required: true, trim: true }) fullName: string;
  @Prop({ trim: true, lowercase: true }) email?: string;
  @Prop({ trim: true }) phone?: string;

  @Prop({ type: String, enum: LeadStage, default: LeadStage.NEW, index: true })
  stage: LeadStage;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  agent: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Property' })
  property?: Types.ObjectId;

  @Prop({ type: String }) source?: string;
  @Prop({ type: Number, min: 0 }) budget?: number;
  @Prop() preference?: string;
  @Prop() nextFollowUpAt?: Date;

  @Prop({ type: [LeadNoteSchema], default: [] }) notes: LeadNote[];

  @Prop({ type: Date, default: null, index: true }) deletedAt?: Date | null;
  createdAt!: Date;
  updatedAt!: Date;
}

export const LeadSchema = SchemaFactory.createForClass(Lead);
LeadSchema.index({ agent: 1, stage: 1, deletedAt: 1 });
