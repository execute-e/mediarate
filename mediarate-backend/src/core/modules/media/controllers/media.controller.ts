import { Auth } from '@/shared/decorators/auth.decorator';
import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse } from '@nestjs/swagger';
import { SearchMissingMediaQuery } from '../dto/request/search-missing-media.dto';
import { ExternalMediaResponseDto } from '../dto/response/external-media-response.dto';
import { MediaResponseDto } from '../dto/response/media-response.dto';
import { MediaService } from '../services/media.service';
import { SuggestMediaDto } from '../dto/request/suggest-media.dto';
import { Request } from 'express';
import { GetMediaListQuery } from '../dto/request/get-media-list.dto';
import { MediaListResponseDto } from '../dto/response/media-list-response.dto';
import { SearchMediaByTitleQuery } from '../dto/request/search-media.dto';
import { MediaDetailsDto } from '../dto/response/media-details-response.dto';
import { Throttle } from '@nestjs/throttler';
import {
  EXTERNAL_SEARCH_THROTTLE,
  SUGGEST_MEDIA_THROTTLE,
} from '@/shared/const/throttle.const';

@Controller('media')
export class MediaController {
  public constructor(private readonly mediaService: MediaService) {}

  @Get()
  @ApiOkResponse({ type: MediaListResponseDto })
  public async getList(
    @Query() query: GetMediaListQuery,
  ): Promise<MediaListResponseDto> {
    return this.mediaService.getList(query);
  }

  @Get('random-top')
  @ApiOkResponse({ type: [MediaResponseDto] })
  public async getRandomTop(): Promise<MediaResponseDto[]> {
    return this.mediaService.getRandomTop();
  }

  @Get('search-by-title')
  @ApiOkResponse({ type: [MediaResponseDto] })
  public async searchMediaByTitle(
    @Query() query: SearchMediaByTitleQuery,
  ): Promise<MediaResponseDto[]> {
    return this.mediaService.searchByTitle(query.searchQuery);
  }

  @Auth()
  @Throttle(EXTERNAL_SEARCH_THROTTLE)
  @Get('search-missing')
  @ApiOkResponse({ type: [ExternalMediaResponseDto] })
  public async searchMissingMedia(
    @Query() query: SearchMissingMediaQuery,
  ): Promise<ExternalMediaResponseDto[]> {
    return this.mediaService.searchMissingMedia(query.type, query.searchQuery);
  }

  // ! must stay below the static GET routes, otherwise ':id' would catch them
  @Get(':id')
  @ApiOkResponse({ type: MediaResponseDto })
  public async getById(@Param('id') id: string): Promise<MediaResponseDto> {
    return this.mediaService.getById(id);
  }

  @Get(':id/details')
  @ApiOkResponse({ type: MediaDetailsDto })
  public async getDetails(@Param('id') id: string): Promise<MediaDetailsDto> {
    return this.mediaService.getDetails(id);
  }

  @Auth()
  @Throttle(SUGGEST_MEDIA_THROTTLE)
  @Post('missing-media')
  @ApiCreatedResponse({ type: MediaResponseDto })
  public async suggest(
    @Req() req: Request,
    @Body() body: SuggestMediaDto,
  ): Promise<MediaResponseDto> {
    return this.mediaService.suggestMedia(req.user.userId, body);
  }
}
