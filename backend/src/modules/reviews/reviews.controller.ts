import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { SubmitReviewDto } from './dto/review.dto';
import { Public } from '../../common/decorators/public.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@Controller('reviews')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReviewsController {
  constructor(private readonly svc: ReviewsService) {}

  /** Any logged-in user can submit/update a review for an agent */
  @Post('agent/:agentId')
  submit(
    @CurrentUser() u: JwtPayload,
    @Param('agentId') agentId: string,
    @Body() dto: SubmitReviewDto,
  ) {
    return this.svc.submit(u.sub, agentId, dto);
  }

  /** Public: list all reviews for an agent */
  @Public()
  @Get('agent/:agentId')
  listForAgent(@Param('agentId') agentId: string) {
    return this.svc.listForAgent(agentId);
  }

  /** Check if current user already reviewed this agent */
  @Get('agent/:agentId/mine')
  myReview(@CurrentUser() u: JwtPayload, @Param('agentId') agentId: string) {
    return this.svc.myReview(u.sub, agentId);
  }
}
