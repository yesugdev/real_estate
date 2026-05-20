import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/message.dto';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';

@Controller('messages')
export class MessagesController {
  constructor(private readonly svc: MessagesService) {}

  /** Send a message */
  @Post()
  send(@CurrentUser() user: JwtPayload, @Body() dto: SendMessageDto) {
    return this.svc.send(user.sub, dto);
  }

  /** My conversation list */
  @Get('conversations')
  conversations(@CurrentUser() user: JwtPayload) {
    return this.svc.conversations(user.sub);
  }

  /** Thread with a specific user */
  @Get('thread/:userId')
  thread(
    @CurrentUser() user: JwtPayload,
    @Param('userId') userId: string,
    @Query('skip') skip = 0,
    @Query('limit') limit = 50,
  ) {
    return this.svc.thread(user.sub, userId, +limit, +skip);
  }

  /** Total unread count badge */
  @Get('unread')
  unread(@CurrentUser() user: JwtPayload) {
    return this.svc.unreadCount(user.sub).then((count) => ({ count }));
  }

  /** Mark all messages from :userId as read */
  @Patch('read/:senderId')
  markRead(@CurrentUser() user: JwtPayload, @Param('senderId') senderId: string) {
    return this.svc.markRead(user.sub, senderId);
  }
}
