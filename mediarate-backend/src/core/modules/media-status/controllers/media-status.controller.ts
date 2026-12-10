import { Auth } from '@/shared/decorators/auth.decorator';
import { REVIEW_WRITE_THROTTLE } from '@/shared/const/throttle.const';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  Req,
} from '@nestjs/common';
import { ApiNoContentResponse, ApiOkResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { SetMediaStatusDto } from '../dto/request/set-media-status.dto';
import {
  MediaStatusResponseDto,
  MyMediaStatusResponseDto,
} from '../dto/response/media-status-response.dto';
import { MediaStatusService } from '../media-status.service';

@Controller('media/:mediaId/status')
export class MediaStatusController {
  public constructor(private readonly statusService: MediaStatusService) {}

  @Auth()
  @Get('me')
  @ApiOkResponse({ type: MyMediaStatusResponseDto })
  public async getMine(
    @Req() req: Request,
    @Param('mediaId') mediaId: string,
  ): Promise<MyMediaStatusResponseDto> {
    return this.statusService.getMine(req.user.userId, mediaId);
  }

  @Auth()
  @Throttle(REVIEW_WRITE_THROTTLE)
  @Put('me')
  @ApiOkResponse({ type: MediaStatusResponseDto })
  public async setMine(
    @Req() req: Request,
    @Param('mediaId') mediaId: string,
    @Body() body: SetMediaStatusDto,
  ): Promise<MediaStatusResponseDto> {
    return this.statusService.setMine(req.user.userId, mediaId, body.status);
  }

  @Auth()
  @Throttle(REVIEW_WRITE_THROTTLE)
  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async deleteMine(
    @Req() req: Request,
    @Param('mediaId') mediaId: string,
  ): Promise<void> {
    await this.statusService.deleteMine(req.user.userId, mediaId);
  }
}
