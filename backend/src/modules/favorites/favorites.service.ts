import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Favorite, FavoriteDocument } from './schemas/favorite.schema';
import { PropertiesService } from '../properties/properties.service';
import { buildPaginated } from '../../common/dto/pagination.dto';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectModel(Favorite.name) private readonly model: Model<FavoriteDocument>,
    private readonly properties: PropertiesService,
  ) {}

  async add(userId: string, propertyId: string) {
    const existing = await this.model.findOne({
      user: new Types.ObjectId(userId),
      property: new Types.ObjectId(propertyId),
    });
    if (existing) return { success: true };
    await this.model.create({
      user: new Types.ObjectId(userId),
      property: new Types.ObjectId(propertyId),
    });
    await this.properties.incFavorite(propertyId, 1);
    return { success: true };
  }

  async remove(userId: string, propertyId: string) {
    const res = await this.model.deleteOne({
      user: new Types.ObjectId(userId),
      property: new Types.ObjectId(propertyId),
    });
    if (res.deletedCount) await this.properties.incFavorite(propertyId, -1);
    return { success: true };
  }

  async check(userId: string, propertyId: string): Promise<boolean> {
    const doc = await this.model.findOne({
      user: new Types.ObjectId(userId),
      property: new Types.ObjectId(propertyId),
    });
    return !!doc;
  }

  async list(userId: string, page = 1, limit = 20) {
    const filter = { user: new Types.ObjectId(userId) };
    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(limit)
        .populate({
          path: 'property',
          populate: { path: 'agent', select: 'fullName email phone agentProfile' },
        }),
      this.model.countDocuments(filter),
    ]);
    return buildPaginated(items, total, page, limit);
  }
}
