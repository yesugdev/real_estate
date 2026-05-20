import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { Property, PropertyDocument } from '../properties/schemas/property.schema';
import { Role } from '../../common/enums/role.enum';
import { UpdateAgentProfileDto, UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto, buildPaginated } from '../../common/dto/pagination.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Property.name) private readonly propertyModel: Model<PropertyDocument>,
  ) {}

  async create(data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    role?: Role;
  }) {
    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await this.userModel.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      role: data.role ?? Role.USER,
      passwordHash,
      agentProfile: data.role === Role.AGENT ? {} : undefined,
    });
    return this.toSafe(user);
  }

  findByEmailWithSecrets(email: string) {
    return this.userModel
      .findOne({ email: email.toLowerCase(), deletedAt: null })
      .select('+passwordHash +refreshTokenHash');
  }

  async findById(id: string) {
    const user = await this.userModel.findOne({ _id: id, deletedAt: null });
    if (!user) throw new NotFoundException('Хэрэглэгч олдсонгүй');
    return this.toSafe(user);
  }

  private async getPropertyStatsBulk(agentIds: Types.ObjectId[]) {
    const counts = await this.propertyModel.aggregate<{
      _id: Types.ObjectId; total: number; active: number; sold: number;
    }>([
      { $match: { agent: { $in: agentIds }, deletedAt: null } },
      {
        $group: {
          _id: '$agent',
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          sold: { $sum: { $cond: [{ $in: ['$status', ['sold', 'rented']] }, 1, 0] } },
        },
      },
    ]);
    return new Map(counts.map((c) => [c._id.toString(), c]));
  }

  private async getPropertyStatsOne(agentId: string) {
    const map = await this.getPropertyStatsBulk([new Types.ObjectId(agentId)]);
    return map.get(agentId) ?? { total: 0, active: 0, sold: 0 };
  }

  async listPublicAgents() {
    const agents = await this.userModel.find({
      deletedAt: null, role: Role.AGENT, isActive: true,
      'agentProfile.isPublic': true,
    }).sort('-createdAt').limit(100);

    const statsMap = await this.getPropertyStatsBulk(agents.map((a) => a._id as Types.ObjectId));

    return agents.map((u) => {
      const safe = this.toSafe(u);
      const { email: _e, ...pub } = safe;
      const s = statsMap.get(u._id.toString());
      return {
        ...pub,
        liveStats: {
          totalListings: s?.total ?? 0,
          activeListings: s?.active ?? 0,
          closedDeals: s?.sold ?? 0,
          rating: u.agentProfile?.rating ?? 0,
        },
      };
    });
  }

  async findPublicAgent(id: string) {
    const user = await this.userModel.findOne({
      _id: id, deletedAt: null, role: Role.AGENT, isActive: true,
      'agentProfile.isPublic': true,
    });
    if (!user) throw new NotFoundException('Агент олдсонгүй');
    const safe = this.toSafe(user);
    const { email: _e, ...pub } = safe;
    const s = await this.getPropertyStatsOne(id);
    return {
      ...pub,
      liveStats: {
        totalListings: s.total,
        activeListings: s.active,
        closedDeals: s.sold,
        rating: user.agentProfile?.rating ?? 0,
      },
    };
  }

  async findByIdWithRefresh(id: string) {
    return this.userModel.findOne({ _id: id, deletedAt: null }).select('+refreshTokenHash');
  }

  async setRefreshTokenHash(id: string, hash: string | null) {
    await this.userModel.updateOne({ _id: id }, { refreshTokenHash: hash });
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.userModel.findOneAndUpdate(
      { _id: id, deletedAt: null },
      { $set: dto },
      { new: true },
    );
    if (!user) throw new NotFoundException('Хэрэглэгч олдсонгүй');
    return this.toSafe(user);
  }

  async updateAgentProfile(id: string, dto: UpdateAgentProfileDto) {
    const update: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(dto)) update[`agentProfile.${k}`] = v;
    const user = await this.userModel.findOneAndUpdate(
      { _id: id, deletedAt: null, role: Role.AGENT },
      { $set: update },
      { new: true },
    );
    if (!user) throw new NotFoundException('Агент олдсонгүй');
    return this.toSafe(user);
  }

  async softDelete(id: string) {
    await this.userModel.updateOne({ _id: id }, { deletedAt: new Date(), isActive: false });
    return { success: true };
  }

  async list(query: PaginationDto & { role?: Role; search?: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const filter: Record<string, unknown> = { deletedAt: null };
    if (query.role) filter.role = query.role;
    if (query.search) {
      filter.$or = [
        { fullName: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
      ];
    }
    const [items, total] = await Promise.all([
      this.userModel
        .find(filter)
        .sort(query.sort ?? '-createdAt')
        .skip((page - 1) * limit)
        .limit(limit),
      this.userModel.countDocuments(filter),
    ]);
    return buildPaginated(items.map((u) => this.toSafe(u)), total, page, limit);
  }

  /** Returns agents enriched with real property counts from DB */
  async listAgentsWithStats(search?: string) {
    const filter: Record<string, unknown> = { deletedAt: null, role: Role.AGENT };
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const agents = await this.userModel.find(filter).sort('-createdAt').limit(100);

    // Aggregate listing counts per agent in one query
    const agentIds = agents.map((a) => a._id);
    const counts = await this.propertyModel.aggregate<{ _id: Types.ObjectId; total: number; active: number; sold: number }>([
      { $match: { agent: { $in: agentIds }, deletedAt: null } },
      {
        $group: {
          _id: '$agent',
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          sold: { $sum: { $cond: [{ $in: ['$status', ['sold', 'rented']] }, 1, 0] } },
        },
      },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c]));

    return agents.map((a) => {
      const c = countMap.get(a._id.toString());
      return {
        ...this.toSafe(a),
        stats: {
          totalListings: c?.total ?? 0,
          activeListings: c?.active ?? 0,
          closedDeals: c?.sold ?? 0,
          rating: a.agentProfile?.rating ?? 0,
        },
      };
    });
  }

  async stats() {
    const [total, agents, users, admins] = await Promise.all([
      this.userModel.countDocuments({ deletedAt: null }),
      this.userModel.countDocuments({ deletedAt: null, role: Role.AGENT }),
      this.userModel.countDocuments({ deletedAt: null, role: Role.USER }),
      this.userModel.countDocuments({ deletedAt: null, role: Role.ADMIN }),
    ]);
    return { total, agents, users, admins };
  }

  toSafe(u: UserDocument) {
    return {
      id: u._id.toString(),
      fullName: u.fullName,
      email: u.email,
      phone: u.phone,
      role: u.role,
      isActive: u.isActive,
      isVerified: u.isVerified,
      agentProfile: u.agentProfile,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    };
  }

  toObjectId(id: string) {
    return new Types.ObjectId(id);
  }
}
