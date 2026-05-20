import { Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favorites: FavoritesService) {}

  @Get('check/:propertyId')
  async check(@Param('propertyId') propertyId: string, @CurrentUser() u: JwtPayload) {
    const saved = await this.favorites.check(u.sub, propertyId);
    return { saved };
  }

  @Get()
  list(
    @CurrentUser() u: JwtPayload,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.favorites.list(u.sub, parseInt(page, 10), parseInt(limit, 10));
  }

  @Post(':propertyId')
  add(@Param('propertyId') propertyId: string, @CurrentUser() u: JwtPayload) {
    return this.favorites.add(u.sub, propertyId);
  }

  @Delete(':propertyId')
  remove(@Param('propertyId') propertyId: string, @CurrentUser() u: JwtPayload) {
    return this.favorites.remove(u.sub, propertyId);
  }
}
