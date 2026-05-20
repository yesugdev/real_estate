import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Role } from '../../../common/enums/role.enum';

export type UserDocument = HydratedDocument<User>;

@Schema({ _id: false })
export class AgentProfile {
  @Prop() licenseNumber?: string;
  @Prop() agencyName?: string;
  @Prop() bio?: string;
  @Prop() avatarUrl?: string;
  @Prop({ default: 0 }) totalListings: number;
  @Prop({ default: 0 }) closedDeals: number;
  @Prop({ default: 0 }) rating: number;
  @Prop({ default: false }) isPublic: boolean;
}
const AgentProfileSchema = SchemaFactory.createForClass(AgentProfile);

@Schema({ timestamps: true, collection: 'users' })
export class User {
  _id: Types.ObjectId;

  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true, index: true })
  email: string;

  @Prop({ required: true, select: false })
  passwordHash: string;

  @Prop()
  phone?: string;

  @Prop({ type: String, enum: Role, default: Role.USER, index: true })
  role: Role;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ type: AgentProfileSchema })
  agentProfile?: AgentProfile;

  @Prop({ type: String, select: false })
  refreshTokenHash?: string;

  @Prop({ type: Date, default: null, index: true })
  deletedAt?: Date | null;

  createdAt!: Date;
  updatedAt!: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ deletedAt: 1, role: 1 });
UserSchema.index({ fullName: 'text', email: 'text' });
