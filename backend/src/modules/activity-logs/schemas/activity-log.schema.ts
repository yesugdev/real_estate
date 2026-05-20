import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ActivityLogDocument = HydratedDocument<ActivityLog>;

@Schema({ timestamps: { createdAt: true, updatedAt: false }, collection: 'activity_logs' })
export class ActivityLog {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  user?: Types.ObjectId;

  @Prop({ required: true, index: true }) action: string;
  @Prop() entity?: string;
  @Prop() entityId?: string;
  @Prop({ type: Object }) metadata?: Record<string, unknown>;
  @Prop() ip?: string;
  @Prop() userAgent?: string;

  createdAt!: Date;
}

export const ActivityLogSchema = SchemaFactory.createForClass(ActivityLog);
ActivityLogSchema.index({ createdAt: -1 });
