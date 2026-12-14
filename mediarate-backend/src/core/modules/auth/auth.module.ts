import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { UserModule } from '../user/user.module';
import { MyJwtModule } from '../jwt/my-jwt.module';
import { AuthRepository } from './auth.repository';
import { CookieService } from './services/cookie.service';
import { RefreshTokenService } from './services/refresh-token.service';
import { MailModule } from '../mail/mail.module';
import { EmailVerificationService } from './services/email-verification.service';
import { SignupCleanupService } from './services/signup-cleanup.service';
import { PasswordResetService } from './services/password-reset.service';
import { AUTH_CLEANUP_JOB_OPTIONS, AUTH_CLEANUP_QUEUE } from './const/tokens';
import { AuthCleanupProcessor } from './jobs/auth-cleanup.processor';
import { AuthCleanupScheduler } from './jobs/auth-cleanup.scheduler';

@Module({
  imports: [
    MyJwtModule,
    UserModule,
    MailModule,
    BullModule.registerQueue({
      name: AUTH_CLEANUP_QUEUE,
      defaultJobOptions: AUTH_CLEANUP_JOB_OPTIONS,
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthRepository,
    AuthService,
    CookieService,
    RefreshTokenService,
    EmailVerificationService,
    SignupCleanupService,
    AuthCleanupProcessor,
    AuthCleanupScheduler,
    PasswordResetService,
  ],
  exports: [AuthService],
})
export class AuthModule {}
