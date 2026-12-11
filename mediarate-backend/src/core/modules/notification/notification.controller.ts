import { SOCIAL_WRITE_THROTTLE } from '@/shared/const/throttle.const';
import { Auth } from '@/shared/decorators/auth.decorator';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { ApiNoContentResponse, ApiOkResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { GetNotificationsQuery } from './dto/get-notifications.dto';
import {
  NotificationListResponseDto,
  UnreadCountResponseDto,
} from './dto/notification-response.dto';
import { NotificationService } from './notification.service';

@Auth()
@Controller('notifications')
export class NotificationController {
  public constructor(
    private readonly notificationService: NotificationService,
  ) {}

  @Get()
  @ApiOkResponse({ type: NotificationListResponseDto })
  public async getList(
    @Req() req: Request,
    @Query() query: GetNotificationsQuery,
  ): Promise<NotificationListResponseDto> {
    return this.notificationService.getPage(req.user.userId, query);
  }

  @Get('unread-count')
  @ApiOkResponse({ type: UnreadCountResponseDto })
  public async getUnreadCount(
    @Req() req: Request,
  ): Promise<UnreadCountResponseDto> {
    return this.notificationService.countUnread(req.user.userId);
  }

  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Put('read-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async markAllRead(@Req() req: Request): Promise<void> {
    await this.notificationService.markAllRead(req.user.userId);
  }

  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Put(':id/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async markRead(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.notificationService.markRead(req.user.userId, id);
  }
}
