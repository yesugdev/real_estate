import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ActivityLog, ActivityLogDocument } from './schemas/activity-log.schema';
import { buildPaginated } from '../../common/dto/pagination.dto';

@Injectable()
export class ActivityLogsService {
  constructor(
    @InjectModel(ActivityLog.name) private readonly model: Model<ActivityLogDocument>,
  ) {}

  log(input: {
    user?: string;
    action: string;
    entity?: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
    ip?: string;
    userAgent?: string;
  }) {
    return this.model.create({
      user: input.user ? new Types.ObjectId(input.user) : undefined,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      metadata: input.metadata,
      ip: input.ip,
      userAgent: input.userAgent,
    });
  }

  async list(page = 1, limit = 50) {
    const [items, total] = await Promise.all([
      this.model
        .find()
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('user', 'fullName email role'),
      this.model.countDocuments(),
    ]);
    return buildPaginated(items, total, page, limit);
  }
}
