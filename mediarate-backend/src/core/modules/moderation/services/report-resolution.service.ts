import { Prisma } from '@/generated/prisma/client';
import { ReportReason } from '@/generated/prisma/enums';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BanService } from '../../ban/ban.service';
import { MEDIA_CACHE_VERSION_KEY } from '../../media/const/media.const';
import { NotificationRepository } from '../../notification/notification.repository';
import { NotificationService } from '../../notification/notification.service';
import { RealtimeGateway } from '../../realtime/realtime.gateway';
import {
  REPORT_ACCEPTED_PENALTY,
  REPORT_ACCEPTED_REWARD,
  REPORT_REJECTED_PENALTY,
} from '../const/moderation.const';
import { ReportEventsService } from '../report-events/report-events.service';
import { ReportRepository } from '../repositories/report.repository';
import { TargetRepository } from '../repositories/target.repository';
import { ReportTarget } from '../types/moderation.types';

const alreadyResolved = () =>
  new ConflictException('This report has already been resolved');

// * what an admin decides about a report. everything that changes the database
// * happens in one transaction, the rest (sockets, caches) after it
@Injectable()
export class ReportResolutionService {
  public constructor(
    private readonly reports: ReportRepository,
    private readonly targets: TargetRepository,
    private readonly events: ReportEventsService,
    private readonly notificationRepository: NotificationRepository,
    private readonly notifications: NotificationService,
    private readonly bans: BanService,
    private readonly realtime: RealtimeGateway,
    private readonly cache: RedisCacheService,
  ) {}

  // * accepting one report accepts every pending report about the same thing
  public async accept(reportId: string, adminId: string) {
    const report = await this.findPending(reportId);
    const target = {
      targetType: report.targetType,
      targetId: report.targetId,
    };

    const outcome = await this.reports.transaction(async (tx) => {
      await this.targets.lock(tx, target, 'resolve');

      const resolved = await this.reports.resolvePending(
        tx,
        target,
        'ACCEPTED',
        adminId,
      );
      // * another admin was faster. throwing rolls the update back
      if (!resolved.some(({ id }) => id === reportId)) throw alreadyResolved();

      const found = await this.targets.find(tx, target);
      if (!found) throw new NotFoundException('The reported thing is gone');
      if (found.isAdmin) {
        throw new BadRequestException("Admins can't be banned");
      }

      const reporterIds = resolved.map(({ reporterId }) => reporterId);
      await this.reports.addRating(tx, reporterIds, REPORT_ACCEPTED_REWARD);

      const notifications = await this.notificationRepository.createForEach(
        tx,
        reporterIds,
        'REPORT_ACCEPTED',
        this.reportOutcome(
          target,
          found.title,
          report.reason,
          REPORT_ACCEPTED_REWARD,
        ),
      );
      const unchanged = { bannedUserId: null, notifications };

      // * already blocked: the owner has paid for it once
      if (found.isBlocked) return unchanged;

      await this.targets.setBlocked(tx, target, report.reason);

      const penalty = found.ownerId ? REPORT_ACCEPTED_PENALTY : 0;
      const sanction = await this.reports.createSanction(tx, {
        ...target,
        userId: found.ownerId,
        targetTitle: found.title,
        reason: report.reason,
        ratingPenalty: penalty,
        createdById: adminId,
      });

      if (!found.ownerId) return unchanged;
      await this.reports.addRating(tx, [found.ownerId], -penalty);

      // * a banned user can't read notifications, the login page tells them
      if (target.targetType === 'USER') {
        return { bannedUserId: found.ownerId, notifications };
      }

      const notification = await this.notificationRepository.create(
        tx,
        found.ownerId,
        'CONTENT_BLOCKED',
        {
          targetType: target.targetType,
          targetTitle: found.title,
          reason: report.reason,
          ratingDelta: -penalty,
          sanctionId: sanction.id,
          canAppeal: true,
        },
      );
      return {
        bannedUserId: null,
        notifications: [...notifications, notification],
      };
    });

    if (outcome.bannedUserId) {
      // * the flag first: a socket reconnecting right away must be refused
      await this.bans.remember(outcome.bannedUserId, true);
      this.realtime.disconnectUser(outcome.bannedUserId);
    }
    // * hidden titles and changed ratings must leave the cached lists
    await this.cache.bumpVersion(MEDIA_CACHE_VERSION_KEY);

    for (const notification of outcome.notifications) {
      this.notifications.publish(notification);
    }
    await this.events.publish(target);
  }

  // * rejects this one report, the others stay
  public async reject(reportId: string, adminId: string) {
    const report = await this.findPending(reportId);
    const target = {
      targetType: report.targetType,
      targetId: report.targetId,
    };

    const notifications = await this.reports.transaction(async (tx) => {
      await this.targets.lock(tx, target, 'resolve');

      const { count } = await this.reports.resolveOne(
        tx,
        reportId,
        'REJECTED',
        adminId,
      );
      if (count === 0) throw alreadyResolved();

      return this.penalizeReporters(
        tx,
        target,
        [report.reporterId],
        report.reason,
      );
    });

    for (const notification of notifications) {
      this.notifications.publish(notification);
    }
    await this.events.publish(target);
  }

  // * rejects every pending report about one thing, e.g. after a brigade
  public async rejectAll(target: ReportTarget, adminId: string) {
    const notifications = await this.reports.transaction(async (tx) => {
      await this.targets.lock(tx, target, 'resolve');

      const resolved = await this.reports.resolvePending(
        tx,
        target,
        'REJECTED',
        adminId,
      );
      if (resolved.length === 0) {
        throw new ConflictException('There are no pending reports left');
      }

      // * each reporter's own reason isn't needed: the text doesn't show it
      return this.penalizeReporters(
        tx,
        target,
        resolved.map(({ reporterId }) => reporterId),
        'OTHER',
      );
    });

    for (const notification of notifications) {
      this.notifications.publish(notification);
    }
    await this.events.publish(target);
  }

  private async penalizeReporters(
    tx: Prisma.TransactionClient,
    target: ReportTarget,
    reporterIds: string[],
    reason: ReportReason,
  ) {
    await this.reports.addRating(tx, reporterIds, -REPORT_REJECTED_PENALTY);
    const found = await this.targets.find(tx, target);

    return this.notificationRepository.createForEach(
      tx,
      reporterIds,
      'REPORT_REJECTED',
      this.reportOutcome(
        target,
        found?.title ?? '',
        reason,
        -REPORT_REJECTED_PENALTY,
      ),
    );
  }

  // * what a reporter is told: nothing to appeal, so no sanction
  private reportOutcome(
    { targetType }: ReportTarget,
    targetTitle: string,
    reason: ReportReason,
    ratingDelta: number,
  ) {
    return {
      targetType,
      targetTitle,
      reason,
      ratingDelta,
      sanctionId: null,
      canAppeal: false,
    };
  }

  private async findPending(id: string) {
    const report = await this.reports.findById(id);
    if (!report) throw new NotFoundException('Report not found');
    if (report.status !== 'PENDING') throw alreadyResolved();

    return report;
  }
}
