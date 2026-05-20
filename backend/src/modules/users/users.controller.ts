import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/enums/role.enum';
import { UpdateAgentProfileDto, UpdateUserDto } from './dto/update-user.dto';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  me(@CurrentUser() user: JwtPayload) {
    return this.users.findById(user.sub);
  }

  @Patch('me')
  updateMe(@CurrentUser() user: JwtPayload, @Body() dto: UpdateUserDto) {
    const { role, isActive, isVerified, ...safe } = dto;
    return this.users.update(user.sub, safe);
  }

  @Patch('me/agent-profile')
  @Roles(Role.AGENT)
  updateMyAgentProfile(@CurrentUser() user: JwtPayload, @Body() dto: UpdateAgentProfileDto) {
    return this.users.updateAgentProfile(user.sub, dto);
  }

  @Get()
  @Roles(Role.ADMIN)
  list(@Query() query: PaginationDto & { role?: Role; search?: string }) {
    return this.users.list(query);
  }

  @Get('stats')
  @Roles(Role.ADMIN)
  stats() {
    return this.users.stats();
  }

  @Get('agents/enriched')
  @Roles(Role.ADMIN)
  agentsEnriched(@Query('search') search?: string) {
    return this.users.listAgentsWithStats(search);
  }

  @Public()
  @Get('agents/public')
  agentsPublicList() {
    return this.users.listPublicAgents();
  }

  @Public()
  @Get('agents/:id/public')
  agentPublic(@Param('id') id: string) {
    return this.users.findPublicAgent(id);
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  one(@Param('id') id: string) {
    return this.users.findById(id);
  }

  @Patch(':id/verify')
  @Roles(Role.ADMIN)
  verify(@Param('id') id: string, @Body() body: { isVerified: boolean }) {
    return this.users.update(id, { isVerified: body.isVerified });
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.users.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.users.softDelete(id);
  }
}
