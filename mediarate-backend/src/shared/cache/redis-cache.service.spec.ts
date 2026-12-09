import { ConfigService } from '@nestjs/config';
import { RedisCacheService } from './redis-cache.service';

const redis = {
  get: jest.fn(),
  set: jest.fn(),
  on: jest.fn(),
  disconnect: jest.fn(),
};

jest.mock('ioredis', () => ({
  __esModule: true,
  default: jest.fn(() => redis),
}));

describe('RedisCacheService', () => {
  let cache: RedisCacheService;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    cache = new RedisCacheService({
      getOrThrow: () => 'redis://localhost:6379',
    } as unknown as ConfigService);
  });

  it('returns a hit without running the loader', async () => {
    redis.get.mockResolvedValue(JSON.stringify({ a: 1 }));
    const loader = jest.fn();

    expect(await cache.getOrSet('k', 60, loader)).toEqual({ a: 1 });
    expect(loader).not.toHaveBeenCalled();
  });

  it('runs the loader on a miss and stores the result with the ttl', async () => {
    redis.get.mockResolvedValue(null);

    expect(
      await cache.getOrSet('k', 60, () => Promise.resolve({ a: 2 })),
    ).toEqual({
      a: 2,
    });
    expect(redis.set).toHaveBeenCalledWith('k', '{"a":2}', 'EX', 60);
  });

  it('still works when redis is down', async () => {
    redis.get.mockRejectedValue(new Error('down'));
    redis.set.mockRejectedValue(new Error('down'));

    expect(await cache.getOrSet('k', 60, () => Promise.resolve('fresh'))).toBe(
      'fresh',
    );
  });

  it('does not cache a failed loader', async () => {
    redis.get.mockResolvedValue(null);

    await expect(
      cache.getOrSet('k', 60, () => Promise.reject(new Error('db'))),
    ).rejects.toThrow('db');
    expect(redis.set).not.toHaveBeenCalled();
  });

  it('caches a falsy value like an empty list', async () => {
    redis.get.mockResolvedValue('[]');
    const loader = jest.fn();

    expect(await cache.getOrSet('k', 60, loader)).toEqual([]);
    expect(loader).not.toHaveBeenCalled();
  });
});
