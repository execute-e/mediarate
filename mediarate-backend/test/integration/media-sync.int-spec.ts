import { NestExpressApplication } from '@nestjs/platform-express';
import { NotFoundException } from '@nestjs/common';
import { getQueueToken } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { createTestApp } from '@test/helpers/create-test-app';
import { resetDb } from '@test/helpers/reset-db';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { MediaSyncService } from '@/core/modules/media/services/media-sync.service';
import { MediaSyncProcessor } from '@/core/modules/media/media-sync.processor';
import { TmdbMovieProvider } from '@/core/modules/media/providers/tmdb-movie.provider';
import {
  MEDIA_SYNC_INTERVAL_MS,
  MEDIA_SYNC_MAX_AGE_MS,
  MEDIA_SYNC_QUEUE,
  MEDIA_SYNC_SCHEDULER_ID,
} from '@/core/modules/media/const/media-sync.const';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('TMDB catalog sync', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let getById: jest.SpyInstance;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);

    // * the scheduled job runs right after the start. the worker is stopped,
    // * so it doesn't sync at the same time as the tests
    await app.get(MediaSyncProcessor).worker.close();
  });

  beforeEach(async () => {
    await resetDb(prisma);
    getById = jest.spyOn(app.get(TmdbMovieProvider), 'getById');
  });

  afterEach(() => getById.mockRestore());

  afterAll(async () => {
    await app.close();
  });

  function createMedia(externalId: string, syncedDaysAgo: number) {
    return prisma.media.create({
      data: {
        title: 'Old title',
        type: 'MOVIE',
        platform: 'TMDB',
        externalId,
        syncedAt: new Date(Date.now() - syncedDaysAgo * DAY_MS),
      },
    });
  }

  async function createReview(mediaId: string) {
    const user = await prisma.user.create({
      data: {
        username: 'alice',
        displayName: 'alice',
        email: 'alice@test.com',
        password: 'hash',
      },
    });

    return prisma.review.create({
      data: { userId: user.id, mediaId, rating: 8 },
    });
  }

  it('refreshes media fetched more than 5 months ago', async () => {
    const media = await createMedia('27205', 170);
    getById.mockResolvedValue({
      externalId: '27205',
      type: 'MOVIE',
      platform: 'TMDB',
      title: 'Inception',
      description: 'A thief who steals corporate secrets',
      imageUrl: 'https://image.tmdb.org/t/p/w500/new.jpg',
      releaseDate: new Date('2010-07-16'),
      externalRating: 8.4,
    });

    const result = await app.get(MediaSyncService).syncStale();

    const saved = await prisma.media.findUniqueOrThrow({
      where: { id: media.id },
    });
    expect(result).toEqual({ updated: 1, deleted: 0, failed: 0 });
    expect(getById).toHaveBeenCalledWith('27205');
    expect(saved).toMatchObject({
      title: 'Inception',
      description: 'A thief who steals corporate secrets',
      imageUrl: 'https://image.tmdb.org/t/p/w500/new.jpg',
      releaseDate: new Date('2010-07-16'),
      externalRating: 8.4,
    });
    expect(Date.now() - saved.syncedAt.getTime()).toBeLessThan(60 * 1000);
  });

  it("doesn't touch media fetched recently", async () => {
    await createMedia('27205', MEDIA_SYNC_MAX_AGE_MS / DAY_MS - 1);

    const result = await app.get(MediaSyncService).syncStale();

    expect(getById).not.toHaveBeenCalled();
    expect(result).toEqual({ updated: 0, deleted: 0, failed: 0 });
  });

  it('deletes media gone from TMDB together with its reviews', async () => {
    const gone = await createMedia('404', 170);
    const kept = await createMedia('27205', 10);
    await createReview(gone.id);
    getById.mockRejectedValue(new NotFoundException());

    const result = await app.get(MediaSyncService).syncStale();

    expect(result).toEqual({ updated: 0, deleted: 1, failed: 0 });
    expect(await prisma.media.findUnique({ where: { id: gone.id } })).toBe(
      null,
    );
    expect(await prisma.review.count()).toBe(0);
    expect(await prisma.media.findUnique({ where: { id: kept.id } })).not.toBe(
      null,
    );
  });

  it('keeps media while TMDB is unavailable', async () => {
    const media = await createMedia('27205', 170);
    await createReview(media.id);
    getById.mockRejectedValue(new Error('TMDB is unavailable'));

    const result = await app.get(MediaSyncService).syncStale();

    const saved = await prisma.media.findUniqueOrThrow({
      where: { id: media.id },
    });
    expect(result).toEqual({ updated: 0, deleted: 0, failed: 1 });
    expect(saved.title).toBe('Old title');
    expect(saved.syncedAt).toEqual(media.syncedAt);
    expect(await prisma.review.count()).toBe(1);
  });

  it('schedules the sync in redis on start', async () => {
    const queue = app.get<Queue>(getQueueToken(MEDIA_SYNC_QUEUE));

    const scheduler = await queue.getJobScheduler(MEDIA_SYNC_SCHEDULER_ID);

    expect(scheduler?.every).toBe(MEDIA_SYNC_INTERVAL_MS);
  });
});
