import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { AuthService } from './services/auth.service';
import { CreateUserDto } from '../user/dto/request/create-user.dto';
import { LoginDto } from './dto/request/login.dto';
import { Response } from 'express';
import { CookieService } from './services/cookie.service';
import { RefreshToken } from './decorators/refresh-token.decorator';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthResponse } from './dto/response/auth-response.dto';
import { RegisterResponse } from './dto/response/register-response.dto';
import { VerifyEmailDto } from './dto/request/verify-email.dto';
import { ResendVerificationDto } from './dto/request/resend-verification.dto';
import { ForgotPasswordDto } from './dto/request/forgot-password.dto';
import { ResetPasswordDto } from './dto/request/reset-password.dto';
import { Throttle } from '@nestjs/throttler';
import {
  EMAIL_LINK_THROTTLE,
  FORGOT_PASSWORD_THROTTLE,
  LOGIN_THROTTLE,
  REGISTER_THROTTLE,
  RESEND_VERIFICATION_THROTTLE,
} from '@/shared/const/throttle.const';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  public constructor(
    private readonly authService: AuthService,
    private readonly cookieService: CookieService,
  ) {}

  @Throttle(REGISTER_THROTTLE)
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({
    type: RegisterResponse,
    description: 'User registered, the confirmation link is sent by email',
  })
  public async register(@Body() dto: CreateUserDto): Promise<RegisterResponse> {
    return this.authService.register(dto);
  }

  @Throttle(EMAIL_LINK_THROTTLE)
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    type: AuthResponse,
    description: 'Email confirmed, session created',
  })
  public async verifyEmail(
    @Res({ passthrough: true }) res: Response,
    @Body() dto: VerifyEmailDto,
  ) {
    const { refreshToken, ...data } = await this.authService.verifyEmail(
      dto.token,
    );
    this.cookieService.setRefreshToken(res, refreshToken);
    return data;
  }

  @Throttle(RESEND_VERIFICATION_THROTTLE)
  @Post('verify-email/resend')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({
    description: 'A new link is sent if the account exists and is unconfirmed',
  })
  public async resendVerification(
    @Body() dto: ResendVerificationDto,
  ): Promise<void> {
    await this.authService.resendVerification(dto.username);
  }

  @Throttle(FORGOT_PASSWORD_THROTTLE)
  @Post('password/forgot')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({
    description:
      'A reset link is sent if a confirmed account has this email. The answer is the same either way',
  })
  public async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<void> {
    await this.authService.forgotPassword(dto.email);
  }

  @Throttle(EMAIL_LINK_THROTTLE)
  @Post('password/reset')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    type: AuthResponse,
    description: 'Password changed, other sessions ended, new session created',
  })
  public async resetPassword(
    @Res({ passthrough: true }) res: Response,
    @Body() dto: ResetPasswordDto,
  ) {
    const { refreshToken, ...data } = await this.authService.resetPassword(
      dto.token,
      dto.password,
    );
    this.cookieService.setRefreshToken(res, refreshToken);
    return data;
  }

  @Throttle(LOGIN_THROTTLE)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    type: AuthResponse,
    description: 'Successfull login, session created',
  })
  public async login(
    @Res({ passthrough: true }) res: Response,
    @Body() dto: LoginDto,
  ) {
    const { refreshToken, ...data } = await this.authService.login(dto);
    this.cookieService.setRefreshToken(res, refreshToken);
    return data;
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Session ended' })
  public async logout(
    @Res({ passthrough: true }) res: Response,
    @RefreshToken() refreshToken: string,
  ) {
    await this.authService.logout(refreshToken);
    this.cookieService.clearRefreshCookie(res);

    return {};
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    description: 'Токены обновлены',
    schema: { properties: { accessToken: { type: 'string' } } },
  })
  public async refresh(
    @Res({ passthrough: true }) res: Response,
    @RefreshToken() refreshToken: string,
  ) {
    const tokens = await this.authService.refresh(refreshToken);

    this.cookieService.setRefreshToken(res, tokens.refreshToken);

    return { accessToken: tokens.accessToken };
  }
}
