import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';
import { SendMessageDto } from './dto/message.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private readonly model: Model<MessageDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly notifications: NotificationsService,
  ) {}

  async send(senderId: string, dto: SendMessageDto): Promise<Message> {
    const msg = await this.model.create({
      sender: new Types.ObjectId(senderId),
      receiver: new Types.ObjectId(dto.receiverId),
      content: dto.content,
      property: dto.propertyId ? new Types.ObjectId(dto.propertyId) : null,
    });

    // Notify receiver
    const sender = await this.userModel.findById(senderId).select('fullName');
    await this.notifications.create({
      user: dto.receiverId,
      title: 'Шинэ мессеж ирлээ',
      body: `${sender?.fullName ?? 'Хэрэглэгч'}: ${dto.content.slice(0, 80)}${dto.content.length > 80 ? '…' : ''}`,
      link: `/dashboard/messages`,
      type: 'message',
    });

    return msg;
  }

  /** One message-thread between two users, oldest first */
  async thread(userA: string, userB: string, limit = 50, skip = 0): Promise<Message[]> {
    const a = new Types.ObjectId(userA);
    const b = new Types.ObjectId(userB);
    return this.model
      .find({
        $or: [
          { sender: a, receiver: b },
          { sender: b, receiver: a },
        ],
      })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .populate('sender', 'fullName agentProfile.avatarUrl role')
      .populate('property', 'title images slug');
  }

  /** List conversations: latest message per unique partner, sorted newest first */
  async conversations(userId: string) {
    const uid = new Types.ObjectId(userId);

    // Aggregate: get last message per conversation partner
    const rows = await this.model.aggregate([
      {
        $match: {
          $or: [{ sender: uid }, { receiver: uid }],
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $addFields: {
          partner: {
            $cond: [{ $eq: ['$sender', uid] }, '$receiver', '$sender'],
          },
        },
      },
      {
        $group: {
          _id: '$partner',
          lastMessage: { $first: '$$ROOT' },
          unread: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$receiver', uid] }, { $eq: ['$read', false] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'partnerInfo',
        },
      },
      { $unwind: '$partnerInfo' },
      {
        $project: {
          partnerId: '$_id',
          partnerName: '$partnerInfo.fullName',
          partnerAvatar: '$partnerInfo.agentProfile.avatarUrl',
          partnerRole: '$partnerInfo.role',
          lastContent: '$lastMessage.content',
          lastAt: '$lastMessage.createdAt',
          unread: 1,
        },
      },
    ]);

    return rows;
  }

  /** Mark all messages in a thread from the given sender as read */
  async markRead(receiverId: string, senderId: string) {
    await this.model.updateMany(
      {
        sender: new Types.ObjectId(senderId),
        receiver: new Types.ObjectId(receiverId),
        read: false,
      },
      { $set: { read: true } },
    );
  }

  /** Total unread count for a user */
  async unreadCount(userId: string): Promise<number> {
    return this.model.countDocuments({
      receiver: new Types.ObjectId(userId),
      read: false,
    });
  }
}
