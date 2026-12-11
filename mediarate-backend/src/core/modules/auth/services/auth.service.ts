import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from '../../user/dto/request/create-user.dto';
import * as bcrypt from 'bcrypt';
import { UserService } from '../../user/user.service';
import { LoginDto } from '../dto/request/login.dto';
import { UserAuthPayload } from '../../jwt/types/user-auth-payload';
import { PASSWORD_CRYPT_SALT } from '../const/passwd';
import { RefreshTokenService } from './refresh-token.service';
import { User } from '@/generated/prisma/client';
import { AuthRepository } from '../auth.repository';
import { EmailVerificationService } from './email-verification.service';
import { PasswordResetService } from './password-reset.service';
import { BanService } from '../../ban/ban.service';
import { bannedSessionException } from '@/shared/exceptions/moderation.exceptions';

// * compared against when the username is unknown, so that answer takes as long
// * as a wrong password and doesn't tell which usernames exist
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  'not-a-real-password',
  PASSWORD_CRYPT_SALT,
);

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  public constructor(
    private readonly userService: UserService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly authRepository: AuthRepository,
    private readonly emailVerificationService: EmailVerificationService,
    private readonly passwordResetService: PasswordResetService,
    private readonly banService: BanService,
  ) {}

  // # method that creates session and extracting password from user object (used in register() and login())
  private async createSession(user: User) {
    // * here, so that no way in is missed: login, email link, password reset
    if (user.bannedAt) throw await this.banService.loginException(user);

    const tokenPayload: UserAuthPayload = {
      userId: user.id,
      role: user.role,
    };

    const { refreshToken, accessToken } =
      await this.refreshTokenService.createPair(tokenPayload);

    /* eslint-disable @typescript-eslint/no-unused-vars */
    const { password, bannedAt, banReason, ...userWithoutPassword } = user;
    /* eslint-enable @typescript-eslint/no-unused-vars */

    return {
      user: this.userService.withImageUrls(userWithoutPassword),
      refreshToken,
      accessToken,
    };
  }

  // * no session yet: the account works only after the link from the email is opened
  public async register(dto: CreateUserDto) {
    // * an abandoned signup with the same email or username shouldn't block a new one
    await this.authRepository.deleteAbandonedSignups({
      OR: [{ email: dto.email }, { username: dto.username }],
    });

    const [email, username] = await Promise.all([
      this.userService.findOneByEmail(dto.email),
      this.userService.findOneByUsername(dto.username),
    ]);

    if (email) {
      throw new ConflictException('User with this email is already exists');
    }

    if (username) {
      throw new ConflictException('User with this username is already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, PASSWORD_CRYPT_SALT);

    const user = await this.userService.create({
      ...dto,
      password: hashedPassword,
    });

    try {
      await this.emailVerificationService.sendLink(user);
    } catch (e) {
      // * without the email there is no way to finish the signup,
      // * so undo it: trying again mustn't fail with "already exists"
      this.logger.error(`Failed to send the confirmation email: ${String(e)}`);
      await this.userService.delete(user.id);
      throw new ServiceUnavailableException(
        "Couldn't send the confirmation email, try again later",
      );
    }

    return { email: user.email };
  }

  public async verifyEmail(token: string) {
    const user = await this.emailVerificationService.verify(token);

    if (!user) {
      throw new BadRequestException('This link is invalid or has expired');
    }

    return this.createSession(user);
  }

  public async resendVerification(username: string) {
    await this.emailVerificationService.resend(username);
  }

  public async forgotPassword(email: string) {
    await this.passwordResetService.requestLink(email);
  }

  // * the new password works right away: the user is logged in, every other session ends
  public async resetPassword(token: string, password: string) {
    const user = await this.passwordResetService.reset(token, password);

    if (!user) {
      throw new BadRequestException('This link is invalid or has expired');
    }

    return this.createSession(user);
  }

  public async login(dto: LoginDto) {
    const user = await this.userService.findOneByUsername(dto.username);

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user?.password ?? DUMMY_PASSWORD_HASH,
    );

    // * the same answer for an unknown username and a wrong password
    if (!user || !isPasswordValid) {
      throw new BadRequestException('Invalid username or password');
    }

    // * checked after the password, so only the owner learns the account is unconfirmed
    if (!user.emailVerifiedAt) {
      throw new ForbiddenException(
        'Confirm your email first, the link is in the email we sent you',
      );
    }

    return this.createSession(user);
  }

  public async logout(refreshToken: string) {
    return this.refreshTokenService.delete(refreshToken);
  }

  public async refresh(refreshToken: string) {
    const payload = await this.refreshTokenService.validate(refreshToken);
    if (!payload) {
      throw new UnauthorizedException('Unauthorized');
    }

    const user = await this.userService.findOneById(payload.userId);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    if (user.bannedAt) throw bannedSessionException();

    const { refreshToken: newRefreshToken, accessToken: newAccessToken } =
      await this.refreshTokenService.rotate(refreshToken, {
        userId: user.id,
        role: user.role,
      });

    return { refreshToken: newRefreshToken, accessToken: newAccessToken };
  }
}
