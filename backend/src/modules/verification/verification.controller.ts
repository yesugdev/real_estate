import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { VerificationService } from './verification.service';
import { SubmitVerificationDto, ReviewVerificationDto } from './dto/verification.dto';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { VerificationStatus } from './schemas/verification-request.schema';

@Controller('verification-requests')
export class VerificationController {
  constructor(private readonly svc: VerificationService) {}

  /** Agent submits a request */
  @Post()
  @Roles(Role.AGENT)
  submit(@CurrentUser() u: JwtPayload, @Body() dto: SubmitVerificationDto) {
    return this.svc.submit(u.sub, dto);
  }

  /** Agent checks their own request status */
  @Get('mine')
  @Roles(Role.AGENT)
  mine(@CurrentUser() u: JwtPayload) {
    return this.svc.mine(u.sub);
  }

  /** Admin: pending count badge */
  @Get('pending-count')
  @Roles(Role.ADMIN)
  pendingCount() {
    return this.svc.pendingCount().then((count) => ({ count }));
  }

  /** Admin: list all requests */
  @Get()
  @Roles(Role.ADMIN)
  list(@Query('status') status?: VerificationStatus) {
    return this.svc.list(status);
  }

  /** Admin: approve */
  @Patch(':id/approve')
  @Roles(Role.ADMIN)
  approve(@Param('id') id: string, @CurrentUser() u: JwtPayload, @Body() dto: ReviewVerificationDto) {
    return this.svc.approve(id, u.sub, dto);
  }

  /** Admin: reject */
  @Patch(':id/reject')
  @Roles(Role.ADMIN)
  reject(@Param('id') id: string, @CurrentUser() u: JwtPayload, @Body() dto: ReviewVerificationDto) {
    return this.svc.reject(id, u.sub, dto);
  }
}
