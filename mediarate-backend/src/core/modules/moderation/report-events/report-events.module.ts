import { Global, Module } from '@nestjs/common';
import { ReportCountsRepository } from './report-counts.repository';
import { ReportEventsService } from './report-events.service';

// * global: the modules that delete reportable content only need this part
@Global()
@Module({
  providers: [ReportEventsService, ReportCountsRepository],
  exports: [ReportEventsService],
})
export class ReportEventsModule {}
