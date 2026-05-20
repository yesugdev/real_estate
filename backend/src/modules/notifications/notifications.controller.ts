import { Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(
    @CurrentUser() u: JwtPayload,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.notifications.list(u.sub, parseInt(page, 10), parseInt(limit, 10));
  }

  @Patch(':id/read')
  markRead(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.notifications.markRead(u.sub, id);
  }

  @Post('read-all')
  markAllRead(@CurrentUser() u: JwtPayload) {
    return this.notifications.markAllRead(u.sub);
  }
}
