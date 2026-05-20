import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Inquiry, InquiryDocument, InquiryStatus } from './schemas/inquiry.schema';
import { Property, PropertyDocument } from '../properties/schemas/property.schema';
import { PropertiesService } from '../properties/properties.service';
import { NotificationsService } from '../notifications/notifications.service';
import { Role } from '../../common/enums/role.enum';
import { buildPaginated } from '../../common/dto/pagination.dto';

export interface CreateInquiryInput {
  property: string;
  fullName: string;
  email?: string;
  phone?: string;
  message: string;
  userId?: string;
}

@Injectable()
export class InquiriesService {
  constructor(
    @InjectModel(Inquiry.name) private readonly model: Model<InquiryDocument>,
    @InjectModel(Property.name) private readonly propertyModel: Model<PropertyDocument>,
    private readonly properties: PropertiesService,
    private readonly notifications: NotificationsService,
  ) {}

  async create(input: CreateInquiryInput) {
    const property = await this.propertyModel.findOne({ _id: input.property, deletedAt: null });
    if (!property) throw new NotFoundException('Зар олдсонгүй');
    const inquiry = await this.model.create({
      property: property._id,
      agent: property.agent,
      user: input.userId ? new Types.ObjectId(input.userId) : undefined,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      message: input.message,
    });
    await this.properties.incInquiry(property._id);
    await this.notifications.create({
      user: property.agent.toString(),
      title: 'Шинэ inquiry',
      body: `${input.fullName} таны "${property.title}" зар руу мессеж илгээлээ.`,
      link: `/dashboard/inquiries/${inquiry._id}`,
      type: 'inquiry',
    });
    return inquiry;
  }

  async list(
    query: { page?: number; limit?: number; status?: InquiryStatus; search?: string },
    user: { sub: string; role: Role },
  ) {
    const filter: FilterQuery<InquiryDocument> = { deletedAt: null };
    if (user.role === Role.AGENT) filter.agent = new Types.ObjectId(user.sub);
    else if (user.role === Role.USER) filter.user = new Types.ObjectId(user.sub);
    if (query.status) filter.status = query.status;
    if (query.search) filter.fullName = { $regex: query.search, $options: 'i' };

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('property', 'title slug price location')
        .populate('agent', 'fullName email phone'),
      this.model.countDocuments(filter),
    ]);
    return buildPaginated(items, total, page, limit);
  }

  async findOne(id: string, user: { sub: string; role: Role }) {
    const inquiry = await this.model
      .findOne({ _id: id, deletedAt: null })
      .populate('property', 'title slug price location')
      .populate('agent', 'fullName email phone');
    if (!inquiry) throw new NotFoundException('Inquiry олдсонгүй');
    if (user.role === Role.AGENT && inquiry.agent.toString() !== user.sub) {
      throw new ForbiddenException();
    }
    if (user.role === Role.USER && inquiry.user?.toString() !== user.sub) {
      throw new ForbiddenException();
    }
    return inquiry;
  }

  async respond(id: string, response: string, user: { sub: string; role: Role }) {
    const inquiry = await this.findOne(id, user);
    inquiry.response = response;
    inquiry.respondedAt = new Date();
    inquiry.status = InquiryStatus.REPLIED;
    await inquiry.save();
    return inquiry;
  }

  async setStatus(id: string, status: InquiryStatus, user: { sub: string; role: Role }) {
    const inquiry = await this.findOne(id, user);
    inquiry.status = status;
    await inquiry.save();
    return inquiry;
  }
}
