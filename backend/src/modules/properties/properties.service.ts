import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Property, PropertyDocument, PropertyStatus } from './schemas/property.schema';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { QueryPropertyDto } from './dto/query-property.dto';
import { buildPaginated } from '../../common/dto/pagination.dto';
import { Role } from '../../common/enums/role.enum';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectModel(Property.name) private readonly model: Model<PropertyDocument>,
    private readonly notifications: NotificationsService,
  ) {}

  private slugify(title: string) {
    const base = title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'property';
    return `${base}-${Date.now().toString(36)}`;
  }

  async create(agentId: string, dto: CreatePropertyDto) {
    const doc = await this.model.create({
      ...dto,
      slug: this.slugify(dto.title),
      agent: new Types.ObjectId(agentId),
      status: dto.status ?? PropertyStatus.PENDING,
    });
    return doc;
  }

  async list(query: QueryPropertyDto, opts: { onlyPublic?: boolean; agentId?: string } = {}) {
    const filter: FilterQuery<PropertyDocument> = { deletedAt: null };

    if (opts.onlyPublic) filter.status = PropertyStatus.ACTIVE;
    else if (query.status) filter.status = query.status;

    if (opts.agentId) filter.agent = new Types.ObjectId(opts.agentId);
    else if (query.agent) filter.agent = new Types.ObjectId(query.agent);

    if (query.propertyType) filter.propertyType = query.propertyType;
    if (query.listingType) filter.listingType = query.listingType;
    if (query.rooms != null) filter.rooms = query.rooms;
    if (query.featured != null) filter.isFeatured = query.featured;
    if (query.city) filter['location.city'] = query.city;
    if (query.district) filter['location.district'] = query.district;

    if (query.minPrice != null || query.maxPrice != null) {
      filter.price = {};
      if (query.minPrice != null) (filter.price as any).$gte = query.minPrice;
      if (query.maxPrice != null) (filter.price as any).$lte = query.maxPrice;
    }
    if (query.minArea != null || query.maxArea != null) {
      filter.area = {};
      if (query.minArea != null) (filter.area as any).$gte = query.minArea;
      if (query.maxArea != null) (filter.area as any).$lte = query.maxArea;
    }
    if (query.search) {
      filter.$text = { $search: query.search };
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sort = query.sort ?? '-createdAt';

    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('agent', 'fullName email phone agentProfile role'),
      this.model.countDocuments(filter),
    ]);
    return buildPaginated(items, total, page, limit);
  }

  async findOne(id: string, opts: { onlyPublic?: boolean } = {}) {
    const isObjectId = Types.ObjectId.isValid(id);
    const filter: FilterQuery<PropertyDocument> = isObjectId
      ? { _id: id, deletedAt: null }
      : { slug: id, deletedAt: null };
    if (opts.onlyPublic) filter.status = PropertyStatus.ACTIVE;
    const doc = await this.model.findOne(filter).populate('agent', 'fullName email phone agentProfile role');
    if (!doc) throw new NotFoundException('Зар олдсонгүй');
    return doc;
  }

  async incrementView(id: string) {
    await this.model.updateOne({ _id: id }, { $inc: { viewCount: 1 } });
  }

  async update(id: string, userId: string, role: Role, dto: UpdatePropertyDto) {
    const property = await this.model.findOne({ _id: id, deletedAt: null });
    if (!property) throw new NotFoundException('Зар олдсонгүй');
    if (role !== Role.ADMIN && property.agent.toString() !== userId) {
      throw new ForbiddenException('Энэ зарыг засах эрхгүй');
    }
    if (dto.status && role !== Role.ADMIN) {
      const allowed: PropertyStatus[] = [PropertyStatus.DRAFT, PropertyStatus.PENDING, PropertyStatus.ARCHIVED];
      if (!allowed.includes(dto.status)) {
        throw new ForbiddenException('Энэ статусыг зөвхөн админ өөрчилнө');
      }
    }
    Object.assign(property, dto);
    await property.save();
    return property;
  }

  async remove(id: string, userId: string, role: Role) {
    const property = await this.model.findOne({ _id: id, deletedAt: null });
    if (!property) throw new NotFoundException('Зар олдсонгүй');
    if (role !== Role.ADMIN && property.agent.toString() !== userId) {
      throw new ForbiddenException('Энэ зарыг устгах эрхгүй');
    }
    property.deletedAt = new Date();
    property.status = PropertyStatus.ARCHIVED;
    await property.save();
    return { success: true };
  }

  async approve(id: string, approve: boolean) {
    const property = await this.model.findOneAndUpdate(
      { _id: id, deletedAt: null },
      { status: approve ? PropertyStatus.ACTIVE : PropertyStatus.REJECTED },
      { new: true },
    );
    if (!property) throw new NotFoundException('Зар олдсонгүй');

    await this.notifications.create({
      user: property.agent.toString(),
      title: approve ? '✅ Таны зар нийтлэгдлээ' : '❌ Таны зар татгалзагдлаа',
      body: approve
        ? `"${property.title}" зар амжилттай нийтлэгдэж, хэрэглэгчдэд харагдаж эхэллээ.`
        : `"${property.title}" зар шаардлага хангаагүй тул татгалзагдлаа. Засварлан дахин илгээнэ үү.`,
      link: `/dashboard/my-listings`,
      type: 'property',
    });

    return property;
  }

  async toggleFeatured(id: string) {
    const p = await this.model.findOne({ _id: id, deletedAt: null });
    if (!p) throw new NotFoundException('Зар олдсонгүй');
    p.isFeatured = !p.isFeatured;
    await p.save();
    return p;
  }

  async agentStats(agentId: string) {
    const oid = new Types.ObjectId(agentId);
    const [total, active, pending, sold, rented] = await Promise.all([
      this.model.countDocuments({ agent: oid, deletedAt: null }),
      this.model.countDocuments({ agent: oid, deletedAt: null, status: PropertyStatus.ACTIVE }),
      this.model.countDocuments({ agent: oid, deletedAt: null, status: PropertyStatus.PENDING }),
      this.model.countDocuments({ agent: oid, deletedAt: null, status: PropertyStatus.SOLD }),
      this.model.countDocuments({ agent: oid, deletedAt: null, status: PropertyStatus.RENTED }),
    ]);
    const viewsAgg = await this.model.aggregate([
      { $match: { agent: oid, deletedAt: null } },
      { $group: { _id: null, views: { $sum: '$viewCount' }, inquiries: { $sum: '$inquiryCount' } } },
    ]);
    return {
      total,
      active,
      pending,
      sold,
      rented,
      views: viewsAgg[0]?.views ?? 0,
      inquiries: viewsAgg[0]?.inquiries ?? 0,
    };
  }

  async globalStats() {
    const [total, active, pending, featured] = await Promise.all([
      this.model.countDocuments({ deletedAt: null }),
      this.model.countDocuments({ deletedAt: null, status: PropertyStatus.ACTIVE }),
      this.model.countDocuments({ deletedAt: null, status: PropertyStatus.PENDING }),
      this.model.countDocuments({ deletedAt: null, isFeatured: true }),
    ]);
    return { total, active, pending, featured };
  }

  incInquiry(id: Types.ObjectId | string) {
    return this.model.updateOne({ _id: id }, { $inc: { inquiryCount: 1 } });
  }
  incFavorite(id: Types.ObjectId | string, delta = 1) {
    return this.model.updateOne({ _id: id }, { $inc: { favoriteCount: delta } });
  }
}
