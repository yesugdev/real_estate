import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { LeadsService } from './leads.service';
import { AddNoteDto, CreateLeadDto, QueryLeadsDto, UpdateLeadDto } from './dto/lead.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@Controller('leads')
@Roles(Role.AGENT, Role.ADMIN)
export class LeadsController {
  constructor(private readonly leads: LeadsService) {}

  @Get()
  list(@Query() q: QueryLeadsDto, @CurrentUser() u: JwtPayload) {
    return this.leads.list(q, u.sub, u.role as Role);
  }

  @Get('pipeline')
  pipeline(@CurrentUser() u: JwtPayload) {
    return this.leads.pipeline(u.sub, u.role as Role);
  }

  @Get(':id')
  one(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.leads.findOne(id, u.sub, u.role as Role);
  }

  @Post()
  create(@Body() dto: CreateLeadDto, @CurrentUser() u: JwtPayload) {
    return this.leads.create(u.sub, dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateLeadDto, @CurrentUser() u: JwtPayload) {
    return this.leads.update(id, u.sub, u.role as Role, dto);
  }

  @Post(':id/notes')
  addNote(@Param('id') id: string, @Body() dto: AddNoteDto, @CurrentUser() u: JwtPayload) {
    return this.leads.addNote(id, u.sub, u.role as Role, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.leads.remove(id, u.sub, u.role as Role);
  }
}
