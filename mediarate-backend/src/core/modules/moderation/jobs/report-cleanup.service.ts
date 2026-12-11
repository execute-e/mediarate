import { Injectable, Logger } from '@nestjs/common';
import { RESOLVED_REPORT_TTL_MS } from '../const/moderation.const';
import { ReportRepository } from '../repositories/report.repository';

// * resolved reports are kept for a day, then deleted
@Injectable()
export class ReportCleanupService {
  private readonly logger = new Logger(ReportCleanupService.name);

  public constructor(private readonly reports: ReportRepository) {}

  public async cleanUp() {
    const { count } = await this.reports.deleteResolvedBefore(
      new Date(Date.now() - RESOLVED_REPORT_TTL_MS),
    );
    if (count > 0) this.logger.log(`deleted ${count} resolved reports`);

    return { deleted: count };
  }
}
