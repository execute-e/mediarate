import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { MyJwtService } from '@/core/modules/jwt/my-jwt.service';
import { UserRole } from '@/generated/prisma/enums';
import { createTestApp } from '@test/helpers/create-test-app';
import { resetDb } from '@test/helpers/reset-db';

describe('admin deletes a review', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let jwt: MyJwtService;

  let mediaId: string;
  let reviewId: string;
  let adminToken: string;
  let userToken: string;

  // * starting the app is slow, so all the tests share one
  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    jwt = app.get(MyJwtService);
  });

  // * every test starts with alice's review on one media, an admin and bob
  beforeEach(async () => {
    await resetDb(prisma);

    const media = await prisma.media.create({
      data: {
        title: 'Inception',
        type: 'MOVIE',
        platform: 'TMDB',
        externalId: '1',
      },
    });
    mediaId = media.id;

    const alice = await createUser('alice', UserRole.USER);
    const review = await prisma.review.create({
      data: { userId: alice.id, mediaId, rating: 8, content: 'Spam' },
    });
    reviewId = review.id;

    adminToken = await createUser('admin', UserRole.ADMIN).then(token);
    userToken = await createUser('bob', UserRole.USER).then(token);
  });

  afterAll(async () => {
    await app.close();
  });

  function createUser(username: string, role: UserRole) {
    return prisma.user.create({
      data: {
        username,
        displayName: username,
        email: `${username}@test.com`,
        password: 'hash',
        role,
      },
    });
  }

  // * signed like after a login, without going through the register limit
  function token(user: { id: string; role: UserRole }) {
    return jwt.generate('access', { userId: user.id, role: user.role }, 60_000);
  }

  function deleteReview(path: string, accessToken?: string) {
    const req = request(app.getHttpServer())
      .delete(`/api/v1/media/${path}`)
      .set('X-Internal-Secret', process.env.INTERNAL_PROXY_SECRET ?? '');

    return accessToken
      ? req.set('Authorization', `Bearer ${accessToken}`)
      : req;
  }

  function reviewExists() {
    return prisma.review
      .findUnique({ where: { id: reviewId } })
      .then((review) => review !== null);
  }

  it("deletes someone else's review and its rating", async () => {
    await deleteReview(`${mediaId}/reviews/${reviewId}`, adminToken).expect(
      204,
    );

    expect(await reviewExists()).toBe(false);
    expect(
      await prisma.media.findUniqueOrThrow({
        where: { id: mediaId },
        select: { ratingCount: true, averageRating: true },
      }),
    ).toEqual({ ratingCount: 0, averageRating: null });
  });

  it('is forbidden for a regular user', async () => {
    await deleteReview(`${mediaId}/reviews/${reviewId}`, userToken).expect(403);

    expect(await reviewExists()).toBe(true);
  });

  it('needs a login', async () => {
    await deleteReview(`${mediaId}/reviews/${reviewId}`).expect(401);

    expect(await reviewExists()).toBe(true);
  });

  it('is not found when the review is on another media', async () => {
    await deleteReview(`other-media/reviews/${reviewId}`, adminToken).expect(
      404,
    );

    expect(await reviewExists()).toBe(true);
  });

  it('still deletes only the own review on the "me" route', async () => {
    await deleteReview(`${mediaId}/reviews/me`, adminToken).expect(204);

    expect(await reviewExists()).toBe(true);
  });
});
