import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  VerificationRequest,
  VerificationRequestDocument,
  VerificationStatus,
} from './schemas/verification-request.schema';
import { UsersService } from '../users/users.service';
import { SubmitVerificationDto, ReviewVerificationDto } from './dto/verification.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class VerificationService {
  constructor(
    @InjectModel(VerificationRequest.name)
    private readonly model: Model<VerificationRequestDocument>,
    private readonly users: UsersService,
    private readonly notifications: NotificationsService,
  ) {}

  async submit(agentId: string, dto: SubmitVerificationDto) {
    const existing = await this.model.findOne({ agent: new Types.ObjectId(agentId) });
    if (existing) {
      if (existing.status === VerificationStatus.PENDING) {
        throw new BadRequestException('Хүсэлт аль хэдийн илгээгдсэн, хүлээж байна');
      }
      // Allow resubmit if rejected
      Object.assign(existing, { ...dto, status: VerificationStatus.PENDING, adminNote: undefined, reviewedAt: undefined });
      return existing.save();
    }
    return this.model.create({ ...dto, agent: new Types.ObjectId(agentId) });
  }

  async mine(agentId: string) {
    return this.model.findOne({ agent: new Types.ObjectId(agentId) });
  }

  async list(status?: VerificationStatus) {
    const filter = status ? { status } : {};
    return this.model
      .find(filter)
      .sort('-createdAt')
      .populate('agent', 'fullName email phone agentProfile role isVerified');
  }

  async approve(id: string, reviewerId: string, dto: ReviewVerificationDto) {
    const req = await this.model.findById(id);
    if (!req) throw new NotFoundException('Хүсэлт олдсонгүй');
    req.status = VerificationStatus.APPROVED;
    req.adminNote = dto.adminNote;
    req.reviewedBy = new Types.ObjectId(reviewerId);
    req.reviewedAt = new Date();
    await req.save();
    // Set agent isVerified = true and sync agentProfile fields
    await this.users.update(req.agent.toString(), { isVerified: true });
    await this.users.updateAgentProfile(req.agent.toString(), {
      licenseNumber: req.licenseNumber,
      agencyName: req.agencyName,
      bio: req.bio,
    });
    await this.notifications.create({
      user: req.agent.toString(),
      title: '✅ Баталгаажуулалт зөвшөөрөгдлөө',
      body: dto.adminNote
        ? `Таны хүсэлт батлагдлаа. Тэмдэглэл: ${dto.adminNote}`
        : 'Таны баталгаажуулалтын хүсэлт амжилттай батлагдлаа.',
      link: '/dashboard/profile',
      type: 'verification',
    });
    return req;
  }

  async reject(id: string, reviewerId: string, dto: ReviewVerificationDto) {
    const req = await this.model.findById(id);
    if (!req) throw new NotFoundException('Хүсэлт олдсонгүй');
    req.status = VerificationStatus.REJECTED;
    req.adminNote = dto.adminNote;
    req.reviewedBy = new Types.ObjectId(reviewerId);
    req.reviewedAt = new Date();
    await req.save();
    await this.users.update(req.agent.toString(), { isVerified: false });
    await this.notifications.create({
      user: req.agent.toString(),
      title: '❌ Баталгаажуулалт татгалзагдлаа',
      body: dto.adminNote
        ? `Таны хүсэлт татгалзагдлаа. Шалтгаан: ${dto.adminNote}`
        : 'Таны баталгаажуулалтын хүсэлт татгалзагдлаа. Дахин хүсэлт илгээж болно.',
      link: '/dashboard/profile',
      type: 'verification',
    });
    return req;
  }

  async pendingCount() {
    return this.model.countDocuments({ status: VerificationStatus.PENDING });
  }
}
