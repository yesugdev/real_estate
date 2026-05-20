import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification, NotificationDocument } from './schemas/notification.schema';
import { buildPaginated } from '../../common/dto/pagination.dto';

export interface CreateNotificationInput {
  user: string;
  title: string;
  body?: string;
  link?: string;
  type?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name) private readonly model: Model<NotificationDocument>,
  ) {}

  create(input: CreateNotificationInput) {
    return this.model.create({
      user: new Types.ObjectId(input.user),
      title: input.title,
      body: input.body,
      link: input.link,
      type: input.type ?? 'system',
    });
  }

  async list(userId: string, page = 1, limit = 20) {
    const filter = { user: new Types.ObjectId(userId) };
    const [items, total, unread] = await Promise.all([
      this.model
        .find(filter)
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(limit),
      this.model.countDocuments(filter),
      this.model.countDocuments({ ...filter, read: false }),
    ]);
    return { ...buildPaginated(items, total, page, limit), unread };
  }

  async markRead(userId: string, id: string) {
    await this.model.updateOne(
      { _id: id, user: new Types.ObjectId(userId) },
      { read: true },
    );
    return { success: true };
  }

  async markAllRead(userId: string) {
    await this.model.updateMany({ user: new Types.ObjectId(userId), read: false }, { read: true });
    return { success: true };
  }
}
