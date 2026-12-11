import { ReportReason } from '@/generated/prisma/enums';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';
import { bannedLoginException } from '@/shared/exceptions/moderation.exceptions';
import { Injectable } from '@nestjs/common';
import { BAN_CACHE_PREFIX, BAN_CACHE_TTL_SECONDS } from './ban.const';
import { BanRepository } from './ban.repository';

@Injectable()
export class BanService {
  public constructor(
    private readonly repository: BanRepository,
    private readonly cache: RedisCacheService,
  ) {}

  // * asked on every authenticated request, so the answer is kept in redis.
  // * without redis the database is asked each time
  public async isBanned(userId: string) {
    const key = BAN_CACHE_PREFIX + userId;
    const cached = await this.cache.get<boolean>(key);
    if (cached !== null) return cached;

    const banned = await this.repository.isBanned(userId);
    // * only if absent: a ban made while we were reading must not be overwritten
    await this.cache.setIfAbsent(key, banned, BAN_CACHE_TTL_SECONDS);
    return banned;
  }

  // * called right after a ban or an unban is committed
  public async remember(userId: string, banned: boolean) {
    await this.cache.set(
      BAN_CACHE_PREFIX + userId,
      banned,
      BAN_CACHE_TTL_SECONDS,
    );
  }

  public findActiveSanction(userId: string) {
    return this.repository.findActiveSanction(userId);
  }

  // * what a banned user sees instead of being logged in
  public async loginException(user: { id: string; banReason: string | null }) {
    const sanction = await this.repository.findActiveSanction(user.id);

    return bannedLoginException(
      user.banReason as ReportReason | null,
      sanction?.appeal?.status ?? null,
    );
  }
}
