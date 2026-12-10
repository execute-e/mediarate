import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { GetUserStatusesQuery } from '../dto/request/get-user-statuses.dto';
import { MediaStatusWithMediaListResponseDto } from '../dto/response/media-status-response.dto';
import { MediaStatusService } from '../media-status.service';

// * statuses of one user across all media (unlike MediaStatusController)
@Controller('statuses')
export class MediaStatusFeedController {
  public constructor(private readonly statusService: MediaStatusService) {}

  @Get('user/:username')
  @ApiOkResponse({ type: MediaStatusWithMediaListResponseDto })
  public async getListByUser(
    @Param('username') username: string,
    @Query() query: GetUserStatusesQuery,
  ): Promise<MediaStatusWithMediaListResponseDto> {
    return this.statusService.getListByUser(username, query);
  }
}
