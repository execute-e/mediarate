import { isUniqueViolation } from '@/shared/utils/prisma-errors';
import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateReportDto } from '../dto/request/create-report.dto';
import { ReportEventsService } from '../report-events/report-events.service';
import { ReportRepository } from '../repositories/report.repository';
import { TargetRepository } from '../repositories/target.repository';

@Injectable()
export class ReportService {
  public constructor(
    private readonly reports: ReportRepository,
    private readonly targets: TargetRepository,
    private readonly events: ReportEventsService,
  ) {}

  public async create(reporterId: string, dto: CreateReportDto) {
    const { targetType, targetId, reason, comment } = dto;
    const target = { targetType, targetId };

    try {
      const report = await this.reports.transaction(async (tx) => {
        // * nobody can resolve it between the check and the insert
        await this.targets.lock(tx, target, 'report');
        const found = await this.targets.find(tx, target);

        // * hidden and private things are reported as missing
        if (!found?.isVisible) {
          throw new NotFoundException('Nothing to report here');
        }
        if (found.ownerId === reporterId) {
          throw new BadRequestException(
            targetType === 'USER'
              ? "You can't report yourself"
              : "You can't report your own content",
          );
        }
        if (found.isAdmin) {
          throw new BadRequestException("Admins can't be reported");
        }

        return this.reports.create(tx, {
          ...target,
          reporterId,
          reason,
          comment,
        });
      });

      await this.events.publish(target);
      return report;
    } catch (e) {
      if (isUniqueViolation(e)) {
        throw new ConflictException({
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          code: 'ALREADY_REPORTED',
          message: 'You have already reported this',
        });
      }
      throw e;
    }
  }
}
