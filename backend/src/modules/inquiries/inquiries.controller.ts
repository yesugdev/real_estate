import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { IsEmail, IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { InquiriesService } from './inquiries.service';
import { InquiryStatus } from './schemas/inquiry.schema';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';

class CreateInquiryDto {
  @IsString() property: string;
  @IsString() @MaxLength(120) fullName: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsString() @MaxLength(2000) message: string;
}

class RespondDto {
  @IsString() @MaxLength(2000) response: string;
}

class StatusDto {
  @IsEnum(InquiryStatus) status: InquiryStatus;
}

@Controller('inquiries')
export class InquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Public()
  @Post('public')
  publicCreate(@Body() dto: CreateInquiryDto) {
    return this.inquiries.create(dto);
  }

  @Post()
  authedCreate(@Body() dto: CreateInquiryDto, @CurrentUser() u: JwtPayload) {
    return this.inquiries.create({ ...dto, userId: u.sub });
  }

  @Get()
  list(
    @Query() q: { page?: number; limit?: number; status?: InquiryStatus; search?: string },
    @CurrentUser() u: JwtPayload,
  ) {
    return this.inquiries.list(q, { sub: u.sub, role: u.role as Role });
  }

  @Get(':id')
  one(@Param('id') id: string, @CurrentUser() u: JwtPayload) {
    return this.inquiries.findOne(id, { sub: u.sub, role: u.role as Role });
  }

  @Patch(':id/respond')
  respond(@Param('id') id: string, @Body() dto: RespondDto, @CurrentUser() u: JwtPayload) {
    return this.inquiries.respond(id, dto.response, { sub: u.sub, role: u.role as Role });
  }

  @Patch(':id/status')
  setStatus(@Param('id') id: string, @Body() dto: StatusDto, @CurrentUser() u: JwtPayload) {
    return this.inquiries.setStatus(id, dto.status, { sub: u.sub, role: u.role as Role });
  }
}
