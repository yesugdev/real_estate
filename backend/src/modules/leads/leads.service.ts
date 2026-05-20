import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Lead, LeadDocument, LeadStage } from './schemas/lead.schema';
import { AddNoteDto, CreateLeadDto, QueryLeadsDto, UpdateLeadDto } from './dto/lead.dto';
import { Role } from '../../common/enums/role.enum';
import { buildPaginated } from '../../common/dto/pagination.dto';

@Injectable()
export class LeadsService {
  constructor(@InjectModel(Lead.name) private readonly model: Model<LeadDocument>) {}

  create(agentId: string, dto: CreateLeadDto) {
    return this.model.create({
      ...dto,
      agent: new Types.ObjectId(agentId),
      property: dto.property ? new Types.ObjectId(dto.property) : undefined,
    });
  }

  async list(query: QueryLeadsDto, agentId: string, role: Role) {
    const filter: FilterQuery<LeadDocument> = { deletedAt: null };
    if (role !== Role.ADMIN) filter.agent = new Types.ObjectId(agentId);
    if (query.stage) filter.stage = query.stage;
    if (query.search) {
      filter.$or = [
        { fullName: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
        { phone: { $regex: query.search, $options: 'i' } },
      ];
    }
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort(query.sort ?? '-updatedAt')
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('property', 'title slug price location'),
      this.model.countDocuments(filter),
    ]);
    return buildPaginated(items, total, page, limit);
  }

  async pipeline(agentId: string, role: Role) {
    const match: Record<string, unknown> = { deletedAt: null };
    if (role !== Role.ADMIN) match.agent = new Types.ObjectId(agentId);
    const grouped = await this.model.aggregate([
      { $match: match },
      { $group: { _id: '$stage', count: { $sum: 1 } } },
    ]);
    const result: Record<string, number> = {};
    for (const s of Object.values(LeadStage)) result[s] = 0;
    for (const g of grouped) result[g._id] = g.count;
    return result;
  }

  async findOne(id: string, agentId: string, role: Role) {
    const lead = await this.model.findOne({ _id: id, deletedAt: null }).populate('property', 'title slug price location');
    if (!lead) throw new NotFoundException('Lead олдсонгүй');
    if (role !== Role.ADMIN && lead.agent.toString() !== agentId) {
      throw new ForbiddenException('Энэ lead-ийг үзэх эрхгүй');
    }
    return lead;
  }

  async update(id: string, agentId: string, role: Role, dto: UpdateLeadDto) {
    const lead = await this.findOne(id, agentId, role);
    Object.assign(lead, dto);
    if (dto.property) lead.property = new Types.ObjectId(dto.property);
    await lead.save();
    return lead;
  }

  async addNote(id: string, agentId: string, role: Role, dto: AddNoteDto) {
    const lead = await this.findOne(id, agentId, role);
    lead.notes.push({ text: dto.text, author: new Types.ObjectId(agentId), createdAt: new Date() });
    await lead.save();
    return lead;
  }

  async remove(id: string, agentId: string, role: Role) {
    const lead = await this.findOne(id, agentId, role);
    lead.deletedAt = new Date();
    await lead.save();
    return { success: true };
  }
}
