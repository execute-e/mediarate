import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserAuthPayload } from './types/user-auth-payload';
import { ConfigService } from '@nestjs/config';
import { JWT_SECRET_ENV_KEYS, JwtTokenKind } from './const/jwt.const';

@Injectable()
export class MyJwtService {
  private readonly secrets: Record<JwtTokenKind, string>;

  public constructor(
    private readonly jwtService: JwtService,
    configService: ConfigService,
  ) {
    // read once at startup, so a missing secret crashes the app right away
    this.secrets = {
      access: configService.getOrThrow<string>(JWT_SECRET_ENV_KEYS.access),
      refresh: configService.getOrThrow<string>(JWT_SECRET_ENV_KEYS.refresh),
    };

    if (this.secrets.access === this.secrets.refresh) {
      throw new Error('JWT access and refresh secrets must be different');
    }
  }

  public async generate<T extends Record<string, any> = UserAuthPayload>(
    kind: JwtTokenKind,
    payload: T,
    expiresIn: number,
  ) {
    return this.jwtService.signAsync(payload, {
      // in seconds
      expiresIn: expiresIn / 1000,
      secret: this.secrets[kind],
    });
  }

  public async verify<T extends Record<string, any> = UserAuthPayload>(
    kind: JwtTokenKind,
    token: string,
  ): Promise<T | undefined> {
    try {
      return await this.jwtService.verifyAsync<T>(token, {
        secret: this.secrets[kind],
      });
    } catch {
      return undefined;
    }
  }
}
