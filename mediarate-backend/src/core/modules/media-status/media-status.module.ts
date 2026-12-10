import { Module } from '@nestjs/common';
import { MediaStatusFeedController } from './controllers/media-status-feed.controller';
import { MediaStatusController } from './controllers/media-status.controller';
import { MediaStatusRepository } from './media-status.repository';
import { MediaStatusService } from './media-status.service';

@Module({
  controllers: [MediaStatusController, MediaStatusFeedController],
  providers: [MediaStatusService, MediaStatusRepository],
})
export class MediaStatusModule {}
