import { ReportTargetType, UserRole } from '@/generated/prisma/enums';
import { Auth } from '@/shared/decorators/auth.decorator';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiNoContentResponse, ApiOkResponse, ApiParam } from '@nestjs/swagger';
import { Request } from 'express';
import { GetAdminReportsQuery } from '../dto/request/get-admin-reports.dto';
import { GetReportTargetsQuery } from '../dto/request/get-report-targets.dto';
import { GetTargetReportsQuery } from '../dto/request/get-target-reports.dto';
import {
  AdminReportListResponseDto,
  AdminTargetReportsResponseDto,
  ReportedTargetListResponseDto,
  ReportTargetSummaryDto,
} from '../dto/response/report-response.dto';
import { AdminReportService } from '../services/admin-report.service';
import { ReportResolutionService } from '../services/report-resolution.service';

const TARGET_TYPE_PARAM = { name: 'type', enum: ReportTargetType };
const targetTypePipe = new ParseEnumPipe(ReportTargetType);

@Auth(UserRole.ADMIN)
@Controller('admin')
export class AdminReportController {
  public constructor(
    private readonly adminReportService: AdminReportService,
    private readonly resolutionService: ReportResolutionService,
  ) {}

  @Get('reports')
  @ApiOkResponse({ type: AdminReportListResponseDto })
  public async getReports(
    @Query() query: GetAdminReportsQuery,
  ): Promise<AdminReportListResponseDto> {
    return this.adminReportService.getReports(query);
  }

  @Get('targets/:type')
  @ApiParam(TARGET_TYPE_PARAM)
  @ApiOkResponse({ type: ReportedTargetListResponseDto })
  public async getReportedTargets(
    @Param('type', targetTypePipe) type: ReportTargetType,
    @Query() query: GetReportTargetsQuery,
  ): Promise<ReportedTargetListResponseDto> {
    return this.adminReportService.getReportedTargets(type, query);
  }

  @Get('targets/:type/:id')
  @ApiParam(TARGET_TYPE_PARAM)
  @ApiOkResponse({ type: ReportTargetSummaryDto })
  public async getSummary(
    @Param('type', targetTypePipe) type: ReportTargetType,
    @Param('id') id: string,
  ): Promise<ReportTargetSummaryDto> {
    return this.adminReportService.getSummary(type, id);
  }

  @Get('targets/:type/:id/reports')
  @ApiParam(TARGET_TYPE_PARAM)
  @ApiOkResponse({ type: AdminTargetReportsResponseDto })
  public async getTargetReports(
    @Param('type', targetTypePipe) type: ReportTargetType,
    @Param('id') id: string,
    @Query() query: GetTargetReportsQuery,
  ): Promise<AdminTargetReportsResponseDto> {
    return this.adminReportService.getTargetReports(type, id, query);
  }

  @Post('targets/:type/:id/reject-all')
  @ApiParam(TARGET_TYPE_PARAM)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async rejectAll(
    @Req() req: Request,
    @Param('type', targetTypePipe) targetType: ReportTargetType,
    @Param('id') targetId: string,
  ): Promise<void> {
    await this.resolutionService.rejectAll(
      { targetType, targetId },
      req.user.userId,
    );
  }

  @Post('reports/:id/accept')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async accept(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.resolutionService.accept(id, req.user.userId);
  }

  @Post('reports/:id/reject')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async reject(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.resolutionService.reject(id, req.user.userId);
  }
}
