import { Module } from '@nestjs/common';
import { PrismaModule } from './config/db/PrismaService/prisma.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { IS_DEV_ENV } from './shared/utils/is-dev';
import { UserModule } from './core/modules/user/user.module';
import { MyJwtModule } from './core/modules/jwt/my-jwt.module';
import { AuthModule } from './core/modules/auth/auth.module';
import { StorageModule } from './core/modules/storage/storage.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { createThrottlerTracker } from './shared/utils/throttler-tracker';
import { DEFAULT_THROTTLE } from './shared/const/throttle.const';
import { APP_GUARD } from '@nestjs/core';
import { MediaModule } from './core/modules/media/media.module';

import { ReviewModule } from './core/modules/review/review.module';
import { MediaStatusModule } from './core/modules/media-status/media-status.module';
import { UserListModule } from './core/modules/user-list/user-list.module';
import { FollowModule } from './core/modules/follow/follow.module';
import { HealthModule } from './core/modules/health/health.module';
import { CacheModule } from './shared/cache/cache.module';
import { BullModule } from '@nestjs/bullmq';
import { redisConnectionFromUrl } from './shared/utils/redis-connection';
import { BanModule } from './core/modules/ban/ban.module';
import { RealtimeModule } from './core/modules/realtime/realtime.module';
import { ReportEventsModule } from './core/modules/moderation/report-events/report-events.module';
import { NotificationModule } from './core/modules/notification/notification.module';
import { ModerationModule } from './core/modules/moderation/moderation.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.development.local', '.env.development'],
      isGlobal: true,
      ignoreEnvFile: !IS_DEV_ENV,
    }),
    PrismaModule,
    CacheModule,
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          ...redisConnectionFromUrl(config.getOrThrow<string>('REDIS_URL')),
          // * without redis, adding a job fails right away instead of waiting
          // * for it to come back while a request hangs. workers simply retry
          enableOfflineQueue: false,
        },
      }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [DEFAULT_THROTTLE],
        errorMessage: 'Too many requests, try again later',
        getTracker: createThrottlerTracker(
          config.getOrThrow<string>('INTERNAL_PROXY_SECRET'),
        ),
      }),
    }),
    BanModule,
    RealtimeModule,
    ReportEventsModule,
    UserModule,
    MyJwtModule,
    AuthModule,
    StorageModule,
    MediaModule,
    ReviewModule,
    MediaStatusModule,
    UserListModule,
    FollowModule,
    NotificationModule,
    ModerationModule,
    HealthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
