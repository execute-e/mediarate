import { SOCIAL_WRITE_THROTTLE } from '@/shared/const/throttle.const';
import { Auth } from '@/shared/decorators/auth.decorator';
import {
  Controller,
  Delete,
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
import { GetFollowsQuery } from './dto/request/get-follows.dto';
import { FollowUserListResponseDto } from './dto/response/follow-response.dto';
import { FollowService } from './follow.service';

@Controller('user/profile/:username')
export class FollowController {
  public constructor(private readonly followService: FollowService) {}

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Put('follow')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async follow(
    @Req() req: Request,
    @Param('username') username: string,
  ): Promise<void> {
    await this.followService.follow(req.user.userId, username);
  }

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Delete('follow')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async unfollow(
    @Req() req: Request,
    @Param('username') username: string,
  ): Promise<void> {
    await this.followService.unfollow(req.user.userId, username);
  }

  @Get('followers')
  @ApiOkResponse({ type: FollowUserListResponseDto })
  public async getFollowers(
    @Param('username') username: string,
    @Query() query: GetFollowsQuery,
  ): Promise<FollowUserListResponseDto> {
    return this.followService.getFollowers(username, query);
  }

  @Get('following')
  @ApiOkResponse({ type: FollowUserListResponseDto })
  public async getFollowing(
    @Param('username') username: string,
    @Query() query: GetFollowsQuery,
  ): Promise<FollowUserListResponseDto> {
    return this.followService.getFollowing(username, query);
  }
}
