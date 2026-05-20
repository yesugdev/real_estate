import { Controller, Get, Query } from '@nestjs/common';
import { ActivityLogsService } from './activity-logs.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@Controller('activity-logs')
@Roles(Role.ADMIN)
export class ActivityLogsController {
  constructor(private readonly logs: ActivityLogsService) {}

  @Get()
  list(@Query('page') page = '1', @Query('limit') limit = '50') {
    return this.logs.list(parseInt(page, 10), parseInt(limit, 10));
  }
}
