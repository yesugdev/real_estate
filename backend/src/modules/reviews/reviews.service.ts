import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema';
import { SubmitReviewDto } from './dto/review.dto';
import { User, UserDocument } from '../users/schemas/user.schema';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private readonly reviewModel: Model<ReviewDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly notifications: NotificationsService,
  ) {}

  async submit(reviewerId: string, agentId: string, dto: SubmitReviewDto) {
    if (reviewerId === agentId) {
      throw new BadRequestException('Өөрөө өөртөө үнэлгээ өгч болохгүй');
    }

    const existing = await this.reviewModel.findOne({
      reviewer: new Types.ObjectId(reviewerId),
      agent: new Types.ObjectId(agentId),
    });

    await this.reviewModel.findOneAndUpdate(
      { reviewer: new Types.ObjectId(reviewerId), agent: new Types.ObjectId(agentId) },
      { $set: { rating: dto.rating, comment: dto.comment } },
      { upsert: true, new: true },
    );

    // Notify agent only on first-time review (not on update)
    if (!existing) {
      const reviewer = await this.userModel.findById(reviewerId).select('fullName');
      await this.notifications.create({
        user: agentId,
        title: 'Шинэ үнэлгээ ирлээ',
        body: `${reviewer?.fullName ?? 'Хэрэглэгч'} танд ${dto.rating} одны үнэлгээ өглөө${dto.comment ? `: "${dto.comment.slice(0, 60)}${dto.comment.length > 60 ? '…' : ''}"` : '.'}`,
        link: `/agents/${agentId}`,
        type: 'review',
      });
    }

    // Recalculate average rating and update agentProfile
    await this.recalcRating(agentId);
    return this.myReview(reviewerId, agentId);
  }

  async listForAgent(agentId: string) {
    return this.reviewModel
      .find({ agent: new Types.ObjectId(agentId) })
      .sort('-createdAt')
      .limit(50)
      .populate('reviewer', 'fullName agentProfile.avatarUrl role');
  }

  async myReview(reviewerId: string, agentId: string) {
    return this.reviewModel.findOne({
      reviewer: new Types.ObjectId(reviewerId),
      agent: new Types.ObjectId(agentId),
    });
  }

  async stats(agentId: string): Promise<{ avg: number; count: number }> {
    const res = await this.reviewModel.aggregate<{ avg: number; count: number }>([
      { $match: { agent: new Types.ObjectId(agentId) } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    return res[0] ?? { avg: 0, count: 0 };
  }

  private async recalcRating(agentId: string) {
    const { avg } = await this.stats(agentId);
    const rounded = Math.round(avg * 10) / 10;
    await this.userModel.updateOne(
      { _id: new Types.ObjectId(agentId) },
      { $set: { 'agentProfile.rating': rounded } },
    );
  }
}
