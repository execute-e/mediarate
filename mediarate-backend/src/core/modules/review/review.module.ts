import { Module } from '@nestjs/common';
import { ReviewController } from './controllers/review.controller';
import { ReviewFeedController } from './controllers/review-feed.controller';
import { ReviewRepository } from './review.repository';
import { ReviewService } from './review.service';

@Module({
  controllers: [ReviewController, ReviewFeedController],
  providers: [ReviewService, ReviewRepository],
})
export class ReviewModule {}
