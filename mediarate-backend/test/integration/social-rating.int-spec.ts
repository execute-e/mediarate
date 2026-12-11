import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { MyJwtService } from '@/core/modules/jwt/my-jwt.service';
import { createTestApp } from '@test/helpers/create-test-app';
import { resetDb } from '@test/helpers/reset-db';

describe('likes, favorites, follows and rating', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let jwt: MyJwtService;

  let mediaId: string;
  let reviewId: string;
  let listId: string;
  let alice: { id: string; token: string };
  let bob: { id: string; token: string };
  let carol: { id: string; token: string };

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    jwt = app.get(MyJwtService);
  });

  // * alice wrote a review and made a public list, bob and carol react to them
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

    alice = await createUser('alice');
    bob = await createUser('bob');
    carol = await createUser('carol');

    const review = await prisma.review.create({
      data: { userId: alice.id, mediaId, rating: 8, content: 'Great' },
    });
    reviewId = review.id;

    const list = await prisma.userList.create({
      data: { userId: alice.id, name: 'Best', isPublic: true },
    });
    listId = list.id;
  });

  afterAll(async () => {
    await app.close();
  });

  async function createUser(username: string) {
    const user = await prisma.user.create({
      data: {
        username,
        displayName: username,
        email: `${username}@test.com`,
        password: 'hash',
        emailVerifiedAt: new Date(),
      },
    });
    const token = await jwt.generate(
      'access',
      { userId: user.id, role: user.role },
      60_000,
    );
    return { id: user.id, token };
  }

  function api(method: 'get' | 'put' | 'delete', path: string, token?: string) {
    const req = request(app.getHttpServer())
      [method](`/api/v1/${path}`)
      .set('X-Internal-Secret', process.env.INTERNAL_PROXY_SECRET ?? '');
    return token ? req.set('Authorization', `Bearer ${token}`) : req;
  }

  async function ratingOf(user: { id: string }) {
    const { rating } = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { rating: true },
    });
    return rating;
  }

  // * 2 + 5 on the review, 2 + 5 on the list, 10 for the follow = 24
  async function reactToEverything(token: string) {
    for (const path of [
      `reviews/${reviewId}/like`,
      `reviews/${reviewId}/favorite`,
      `lists/${listId}/like`,
      `lists/${listId}/favorite`,
      'user/profile/alice/follow',
    ]) {
      await api('put', path, token).expect(204);
    }
  }

  it.each([
    ['like on a review', () => `reviews/${reviewId}/like`, 2],
    ['favorite review', () => `reviews/${reviewId}/favorite`, 5],
    ['like on a list', () => `lists/${listId}/like`, 2],
    ['favorite list', () => `lists/${listId}/favorite`, 5],
    ['follow', () => 'user/profile/alice/follow', 10],
  ])('counts a %s once and takes it back', async (_name, path, points) => {
    await api('put', path(), bob.token).expect(204);
    await api('put', path(), bob.token).expect(204);
    expect(await ratingOf(alice)).toBe(points);

    await api('put', path(), carol.token).expect(204);
    expect(await ratingOf(alice)).toBe(points * 2);

    await api('delete', path(), bob.token).expect(204);
    await api('delete', path(), bob.token).expect(204);
    expect(await ratingOf(alice)).toBe(points);
    expect(await ratingOf(bob)).toBe(0);
  });

  it('refuses actions on your own content and on yourself', async () => {
    for (const path of [
      `reviews/${reviewId}/like`,
      `reviews/${reviewId}/favorite`,
      `lists/${listId}/like`,
      `lists/${listId}/favorite`,
      'user/profile/alice/follow',
    ]) {
      await api('put', path, alice.token).expect(400);
      await api('put', path).expect(401);
    }
    expect(await ratingOf(alice)).toBe(0);
  });

  it('refuses a review without text, a private list and missing things', async () => {
    await prisma.review.update({
      where: { id: reviewId },
      data: { content: null },
    });
    await prisma.userList.update({
      where: { id: listId },
      data: { isPublic: false },
    });

    await api('put', `reviews/${reviewId}/like`, bob.token).expect(400);
    await api('put', `reviews/${reviewId}/favorite`, bob.token).expect(400);
    await api('put', `lists/${listId}/like`, bob.token).expect(404);
    await api('put', 'reviews/missing/like', bob.token).expect(404);
    await api('put', 'lists/missing/like', bob.token).expect(404);
    await api('put', 'user/profile/nobody/follow', bob.token).expect(404);

    // * the database refuses it too, in case the text is removed mid-request
    const { count } = await prisma.reviewLike.createMany({
      data: { userId: bob.id, reviewId, authorId: alice.id },
    });
    expect(count).toBe(0);
    expect(await ratingOf(alice)).toBe(0);
  });

  it('drops likes and favorites when a review loses its text', async () => {
    await reactToEverything(bob.token);
    expect(await ratingOf(alice)).toBe(24);

    // * editing the rating or the text keeps them
    await api('put', `media/${mediaId}/reviews/me`, alice.token)
      .send({ rating: 3, content: 'Changed my mind' })
      .expect(200);
    expect(await ratingOf(alice)).toBe(24);

    const res = await api('put', `media/${mediaId}/reviews/me`, alice.token)
      .send({ rating: 3 })
      .expect(200);
    expect(res.body).toMatchObject({ likeCount: 0, favoriteCount: 0 });
    expect(await prisma.reviewLike.count()).toBe(0);
    expect(await prisma.reviewFavorite.count()).toBe(0);
    expect(await ratingOf(alice)).toBe(17);
  });

  it('takes the points back when a review or a list is deleted', async () => {
    await reactToEverything(bob.token);

    await api('delete', `media/${mediaId}/reviews/me`, alice.token).expect(204);
    expect(await ratingOf(alice)).toBe(17);

    await api('delete', `lists/${listId}`, alice.token).expect(204);
    expect(await ratingOf(alice)).toBe(10);
  });

  it('takes the points back when the media is deleted with its reviews', async () => {
    await reactToEverything(bob.token);

    await prisma.media.delete({ where: { id: mediaId } });

    expect(await ratingOf(alice)).toBe(17);
  });

  it("takes back a deleted user's likes, favorites and follows", async () => {
    await reactToEverything(bob.token);
    await reactToEverything(carol.token);
    expect(await ratingOf(alice)).toBe(48);

    await prisma.user.delete({ where: { id: bob.id } });

    expect(await ratingOf(alice)).toBe(24);
  });

  it('lets an author with likes and followers be deleted', async () => {
    await reactToEverything(bob.token);
    await api('put', 'user/profile/bob/follow', alice.token).expect(204);

    await prisma.user.delete({ where: { id: alice.id } });

    expect(await prisma.follow.count()).toBe(0);
    expect(await prisma.listLike.count()).toBe(0);
    expect(await ratingOf(bob)).toBe(0);
  });

  it('shows counts, and what the viewer has reacted to', async () => {
    await reactToEverything(bob.token);
    await api('put', `reviews/${reviewId}/like`, carol.token).expect(204);

    const mine = {
      likeCount: 2,
      favoriteCount: 1,
      likedByMe: true,
      favoritedByMe: true,
    };
    const guests = { ...mine, likedByMe: false, favoritedByMe: false };

    const reviews = `media/${mediaId}/reviews`;
    expect((await api('get', reviews, bob.token)).body).toMatchObject({
      items: [mine],
    });
    expect((await api('get', reviews)).body).toMatchObject({ items: [guests] });
    expect((await api('get', 'reviews/latest', bob.token)).body).toMatchObject([
      mine,
    ]);
    expect((await api('get', 'reviews/user/alice')).body).toMatchObject({
      items: [guests],
    });
    expect((await api('get', `lists/${listId}`, bob.token)).body).toMatchObject(
      { ...mine, likeCount: 1 },
    );
    expect((await api('get', 'lists/user/alice')).body).toMatchObject({
      items: [{ ...guests, likeCount: 1 }],
    });

    const profile = 'user/profile/alice';
    expect((await api('get', profile, bob.token)).body).toMatchObject({
      rating: 26,
      followersCount: 1,
      followingCount: 0,
      isFollowedByMe: true,
    });
    expect((await api('get', profile)).body).toMatchObject({
      isFollowedByMe: false,
    });
  });

  it('shows favorites only to their owner', async () => {
    await reactToEverything(bob.token);

    expect(
      (await api('get', 'reviews/favorites', bob.token).expect(200)).body,
    ).toMatchObject({
      total: 1,
      items: [{ id: reviewId, favoritedByMe: true, media: { id: mediaId } }],
    });
    expect(
      (await api('get', 'lists/favorites', bob.token).expect(200)).body,
    ).toMatchObject({ total: 1, items: [{ id: listId }] });
    expect(
      (await api('get', 'reviews/favorites', carol.token)).body,
    ).toMatchObject({ total: 0 });

    await api('get', 'reviews/favorites').expect(401);
    await api('get', 'lists/favorites').expect(401);

    await prisma.userList.update({
      where: { id: listId },
      data: { isPublic: false },
    });
    expect((await api('get', 'lists/favorites', bob.token)).body).toMatchObject(
      { total: 0 },
    );
  });

  it('lists followers and following to anyone', async () => {
    await api('put', 'user/profile/alice/follow', bob.token).expect(204);

    expect(
      (await api('get', 'user/profile/alice/followers').expect(200)).body,
    ).toMatchObject({ total: 1, items: [{ username: 'bob' }] });
    expect(
      (await api('get', 'user/profile/bob/following').expect(200)).body,
    ).toMatchObject({ total: 1, items: [{ username: 'alice' }] });
    await api('get', 'user/profile/nobody/followers').expect(404);
  });
});
