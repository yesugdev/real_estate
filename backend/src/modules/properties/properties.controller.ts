import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { QueryPropertyDto } from './dto/query-property.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly properties: PropertiesService) {}

  @Public()
  @Get('public')
  publicList(@Query() query: QueryPropertyDto) {
    return this.properties.list(query, { onlyPublic: true });
  }

  @Public()
  @Get('public/:idOrSlug')
  async publicOne(@Param('idOrSlug') idOrSlug: string) {
    const p = await this.properties.findOne(idOrSlug, { onlyPublic: true });
    await this.properties.incrementView(p._id.toString());
    return p;
  }

  @Get('stats/global')
  @Roles(Role.ADMIN)
  globalStats() {
    return this.properties.globalStats();
  }

  @Get('stats/agent')
  @Roles(Role.AGENT, Role.USER, Role.ADMIN)
  agentStats(@CurrentUser() user: JwtPayload) {
    return this.properties.agentStats(user.sub);
  }

  @Get('mine')
  @Roles(Role.AGENT, Role.USER, Role.ADMIN)
  mine(@CurrentUser() user: JwtPayload, @Query() query: QueryPropertyDto) {
    return this.properties.list(query, { agentId: user.sub });
  }

  @Get()
  @Roles(Role.ADMIN, Role.AGENT)
  list(@Query() query: QueryPropertyDto) {
    return this.properties.list(query);
  }

  @Get(':id')
  one(@Param('id') id: string) {
    return this.properties.findOne(id);
  }

  @Post()
  @Roles(Role.AGENT, Role.USER, Role.ADMIN)
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreatePropertyDto) {
    return this.properties.create(user.sub, dto);
  }

  @Patch(':id')
  @Roles(Role.AGENT, Role.USER, Role.ADMIN)
  update(@Param('id') id: string, @CurrentUser() user: JwtPayload, @Body() dto: UpdatePropertyDto) {
    return this.properties.update(id, user.sub, user.role as Role, dto);
  }

  @Delete(':id')
  @Roles(Role.AGENT, Role.USER, Role.ADMIN)
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.properties.remove(id, user.sub, user.role as Role);
  }

  @Patch(':id/approve')
  @Roles(Role.ADMIN)
  approve(@Param('id') id: string, @Body() body: { approve: boolean }) {
    return this.properties.approve(id, body.approve);
  }

  @Patch(':id/feature')
  @Roles(Role.ADMIN)
  feature(@Param('id') id: string) {
    return this.properties.toggleFeatured(id);
  }
}
