import { UserRole } from '@/generated/prisma/enums';
import { Auth } from '@/shared/decorators/auth.decorator';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiNoContentResponse, ApiOkResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { GetAppealsQuery } from '../dto/request/get-appeals.dto';
import { AdminAppealListResponseDto } from '../dto/response/appeal-response.dto';
import { AppealService } from '../services/appeal.service';

@Auth(UserRole.ADMIN)
@Controller('admin/appeals')
export class AdminAppealController {
  public constructor(private readonly appealService: AppealService) {}

  @Get()
  @ApiOkResponse({ type: AdminAppealListResponseDto })
  public async getList(
    @Query() query: GetAppealsQuery,
  ): Promise<AdminAppealListResponseDto> {
    return this.appealService.getPage(query);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async approve(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.appealService.approve(id, req.user.userId);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async reject(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.appealService.reject(id, req.user.userId);
  }
}
