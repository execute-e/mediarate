import { redisConnectionFromUrl } from '@/shared/utils/redis-connection';
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

// * the cache only saves work, so when redis is down it is skipped: reads
// * miss, writes are dropped, and the caller just does the real work
@Injectable()
export class RedisCacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisCacheService.name);
  private readonly redis: Redis;

  public constructor(configService: ConfigService) {
    this.redis = new Redis({
      ...redisConnectionFromUrl(configService.getOrThrow<string>('REDIS_URL')),
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
    });
    // * without a listener ioredis logs every failed reconnect as unhandled
    this.redis.on('error', () => undefined);
  }

  // * with the offline queue off, a command sent while the lazy connection is
  // * still opening is rejected, so the first requests after a start always
  // * missed the cache. connect up front, and never fail the start over it
  public async onModuleInit() {
    try {
      await this.redis.connect();
    } catch (e) {
      this.logger.warn(`Redis is unavailable: ${(e as Error).message}`);
    }
  }

  // * values go through JSON, so a Date comes back as an ISO string. that is
  // * fine for data that is sent to a client as JSON anyway
  public async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);
      return value ? (JSON.parse(value) as T) : null;
    } catch (e) {
      this.logger.warn(`Cache read failed: ${(e as Error).message}`);
      return null;
    }
  }

  public async set(key: string, value: unknown, ttlSeconds: number) {
    try {
      await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (e) {
      this.logger.warn(`Cache write failed: ${(e as Error).message}`);
    }
  }

  // * for filling the cache after a read: never overwrites a value that
  // * somebody who knows better has set in the meantime
  public async setIfAbsent(key: string, value: unknown, ttlSeconds: number) {
    try {
      await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds, 'NX');
    } catch (e) {
      this.logger.warn(`Cache write failed: ${(e as Error).message}`);
    }
  }

  // * a counter that goes into cache keys: bumping it drops everything cached
  // * before, including what a slower request is about to write
  public async getVersion(key: string) {
    return (await this.get<number>(key)) ?? 0;
  }

  public async bumpVersion(key: string) {
    try {
      await this.redis.incr(key);
    } catch (e) {
      this.logger.warn(`Cache invalidation failed: ${(e as Error).message}`);
    }
  }

  // * a failed loader is never cached, the error goes to the caller
  public async getOrSet<T>(
    key: string,
    ttlSeconds: number,
    loader: () => Promise<T>,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;

    const value = await loader();
    await this.set(key, value, ttlSeconds);
    return value;
  }

  public onModuleDestroy() {
    this.redis.disconnect();
  }
}
