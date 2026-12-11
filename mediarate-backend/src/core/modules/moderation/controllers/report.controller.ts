import { REPORT_THROTTLE } from '@/shared/const/throttle.const';
import { Auth } from '@/shared/decorators/auth.decorator';
import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiCreatedResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { CreateReportDto } from '../dto/request/create-report.dto';
import { CreatedResponseDto } from '../dto/response/report-response.dto';
import { ReportService } from '../services/report.service';

@Controller('reports')
export class ReportController {
  public constructor(private readonly reportService: ReportService) {}

  @Auth()
  @Throttle(REPORT_THROTTLE)
  @Post()
  @ApiCreatedResponse({ type: CreatedResponseDto })
  public async create(
    @Req() req: Request,
    @Body() body: CreateReportDto,
  ): Promise<CreatedResponseDto> {
    return this.reportService.create(req.user.userId, body);
  }
}
