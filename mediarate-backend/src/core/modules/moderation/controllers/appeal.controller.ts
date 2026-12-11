import {
  APPEAL_THROTTLE,
  BAN_APPEAL_THROTTLE,
} from '@/shared/const/throttle.const';
import { Auth } from '@/shared/decorators/auth.decorator';
import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiCreatedResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import {
  CreateAppealDto,
  CreateBanAppealDto,
} from '../dto/request/create-appeal.dto';
import { CreatedResponseDto } from '../dto/response/report-response.dto';
import { AppealService } from '../services/appeal.service';

@Controller('appeals')
export class AppealController {
  public constructor(private readonly appealService: AppealService) {}

  @Auth()
  @Throttle(APPEAL_THROTTLE)
  @Post()
  @ApiCreatedResponse({ type: CreatedResponseDto })
  public async create(
    @Req() req: Request,
    @Body() body: CreateAppealDto,
  ): Promise<CreatedResponseDto> {
    return this.appealService.create(req.user.userId, body);
  }

  // * public: it takes a password, so the limit is as tight as it gets
  @Throttle(BAN_APPEAL_THROTTLE)
  @Post('ban')
  @ApiCreatedResponse({ type: CreatedResponseDto })
  public async createForBan(
    @Body() body: CreateBanAppealDto,
  ): Promise<CreatedResponseDto> {
    return this.appealService.createForBan(body);
  }
}
