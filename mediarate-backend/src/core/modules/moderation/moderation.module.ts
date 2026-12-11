import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { NotificationModule } from '../notification/notification.module';
import { UserModule } from '../user/user.module';
import {
  REPORT_CLEANUP_JOB_OPTIONS,
  REPORT_CLEANUP_QUEUE,
} from './const/moderation.const';
import { AdminAppealController } from './controllers/admin-appeal.controller';
import { AdminReportController } from './controllers/admin-report.controller';
import { AppealController } from './controllers/appeal.controller';
import { ReportController } from './controllers/report.controller';
import { ReportCleanupProcessor } from './jobs/report-cleanup.processor';
import { ReportCleanupScheduler } from './jobs/report-cleanup.scheduler';
import { ReportCleanupService } from './jobs/report-cleanup.service';
import { AdminReportRepository } from './repositories/admin-report.repository';
import { AppealRepository } from './repositories/appeal.repository';
import { ReportRepository } from './repositories/report.repository';
import { TargetRepository } from './repositories/target.repository';
import { AdminReportService } from './services/admin-report.service';
import { AppealService } from './services/appeal.service';
import { ReportResolutionService } from './services/report-resolution.service';
import { ReportService } from './services/report.service';

// * reports, appeals and the admin side of both
@Module({
  imports: [
    UserModule,
    NotificationModule,
    BullModule.registerQueue({
      name: REPORT_CLEANUP_QUEUE,
      defaultJobOptions: REPORT_CLEANUP_JOB_OPTIONS,
    }),
  ],
  controllers: [
    ReportController,
    AppealController,
    AdminReportController,
    AdminAppealController,
  ],
  providers: [
    ReportService,
    ReportResolutionService,
    AdminReportService,
    AppealService,
    ReportRepository,
    TargetRepository,
    AppealRepository,
    AdminReportRepository,
    ReportCleanupService,
    ReportCleanupProcessor,
    ReportCleanupScheduler,
  ],
})
export class ModerationModule {}
