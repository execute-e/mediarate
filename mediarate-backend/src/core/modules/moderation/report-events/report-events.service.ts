import { Injectable, Logger } from '@nestjs/common';
import { REALTIME_EVENTS } from '../../realtime/realtime.const';
import { RealtimeGateway } from '../../realtime/realtime.gateway';
import { ReportTarget } from '../types/moderation.types';
import { ReportCountsRepository } from './report-counts.repository';

// * keeps the admins' report counters live
@Injectable()
export class ReportEventsService {
  private readonly logger = new Logger(ReportEventsService.name);

  public constructor(
    private readonly repository: ReportCountsRepository,
    private readonly realtime: RealtimeGateway,
  ) {}

  public countPending(target: ReportTarget) {
    return this.repository.countPending(target);
  }

  // * the change is already saved, so a failure here mustn't fail the request
  public async publish({ targetType, targetId }: ReportTarget) {
    try {
      const counts = await this.repository.countPending({
        targetType,
        targetId,
      });
      this.realtime.emitToAdmins(REALTIME_EVENTS.reportsChanged, {
        targetType,
        targetId,
        counts,
      });
    } catch (e) {
      this.logger.warn(`Could not publish report counts: ${String(e)}`);
    }
  }

  // * for an owner deleting their content: the database drops its pending
  // * reports, the admins have to hear about it
  public async whileDeleting<T>(
    target: ReportTarget,
    remove: () => Promise<T>,
  ): Promise<T> {
    const hadReports = await this.repository.hasPending(target);
    const result = await remove();
    if (hadReports) await this.publish(target);

    return result;
  }
}
