import { NestExpressApplication } from '@nestjs/platform-express';
import { getQueueToken } from '@nestjs/bullmq';
import * as bcrypt from 'bcrypt';
import { Queue } from 'bullmq';
import { io, Socket } from 'socket.io-client';
import request from 'supertest';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { REFRESH_TOKEN_COOKIE_NAME } from '@/core/modules/auth/const/cookies';
import { MyJwtService } from '@/core/modules/jwt/my-jwt.service';
import { MediaRepository } from '@/core/modules/media/media.repository';
import {
  REPORT_CLEANUP_INTERVAL_MS,
  REPORT_CLEANUP_QUEUE,
  REPORT_CLEANUP_SCHEDULER_ID,
} from '@/core/modules/moderation/const/moderation.const';
import { ReportCleanupService } from '@/core/modules/moderation/jobs/report-cleanup.service';
import { SOCKET_PATH } from '@/core/modules/realtime/realtime.const';
import { captureMail } from '@test/helpers/capture-mail';
import { createTestApp } from '@test/helpers/create-test-app';
import { resetDb } from '@test/helpers/reset-db';

const PASSWORD = 'Str0ng!password';
const HOUR_MS = 60 * 60 * 1000;

interface Person {
  id: string;
  username: string;
  token: string;
}

interface Body {
  [key: string]: any;
}

describe('reports, bans, appeals and notifications', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let jwt: MyJwtService;
  let mail: ReturnType<typeof captureMail>;
  let passwordHash: string;
  let testNumber = 0;
  const sockets: Socket[] = [];

  let admin: Person;
  let admin2: Person;
  // * wrote a review (2/10) and a public list, and suggested the media
  let author: Person;
  // * rated the same media 8/10
  let fan: Person;
  let reporter: Person;
  let mediaId: string;
  let reviewId: string;
  let listId: string;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    jwt = app.get(MyJwtService);
    mail = captureMail(app);
    passwordHash = await bcrypt.hash(PASSWORD, 4);
  });

  beforeEach(async () => {
    testNumber++;
    await resetDb(prisma);

    admin = await createUser('admin', 'ADMIN');
    admin2 = await createUser('admin_two', 'ADMIN');
    author = await createUser('author');
    fan = await createUser('fanboy');
    reporter = await createUser('reporter');

    mediaId = (await createMedia('Inception', '1', author.id)).id;
    reviewId = (
      await prisma.review.create({
        data: { userId: author.id, mediaId, rating: 2, content: 'Awful stuff' },
      })
    ).id;
    await prisma.review.create({
      data: { userId: fan.id, mediaId, rating: 8, content: 'Loved it' },
    });
    listId = (
      await prisma.userList.create({
        data: {
          userId: author.id,
          name: 'Watch these',
          isPublic: true,
          items: { create: { mediaId } },
        },
      })
    ).id;
  });

  afterEach(() => {
    sockets.splice(0).forEach((socket) => socket.disconnect());
  });

  afterAll(async () => {
    await app.close();
  });

  async function createUser(
    username: string,
    role: 'USER' | 'ADMIN' = 'USER',
  ): Promise<Person> {
    const user = await prisma.user.create({
      data: {
        username,
        displayName: username,
        email: `${username}@test.com`,
        password: passwordHash,
        role,
        emailVerifiedAt: new Date(),
      },
    });
    const token = await jwt.generate(
      'access',
      { userId: user.id, role: user.role },
      60_000,
    );
    return { id: user.id, username, token };
  }

  function createMedia(
    title: string,
    externalId: string,
    suggestedById?: string,
  ) {
    return prisma.media.create({
      data: {
        title,
        externalId,
        suggestedById,
        type: 'MOVIE',
        platform: 'TMDB',
        imageUrl: `https://image.test/${externalId}.jpg`,
      },
    });
  }

  // * every test has its own ip, so the rate limits don't add up
  function api(
    method: 'get' | 'put' | 'post' | 'delete',
    path: string,
    person?: Person,
  ) {
    const req = request(app.getHttpServer())
      [method](`/api/v1/${path}`)
      .set('X-Internal-Secret', process.env.INTERNAL_PROXY_SECRET ?? '')
      .set('X-Client-IP', `10.1.0.${testNumber}`);
    return person ? req.set('Authorization', `Bearer ${person.token}`) : req;
  }

  async function get(path: string, person?: Person) {
    const res = await api('get', path, person).expect(200);
    return res.body as Body;
  }

  async function report(
    person: Person,
    targetType: string,
    targetId: string,
    reason = 'SPAM',
  ) {
    const res = await api('post', 'reports', person)
      .send({ targetType, targetId, reason })
      .expect(201);
    return (res.body as { id: string }).id;
  }

  function accept(reportId: string, by = admin) {
    return api('post', `admin/reports/${reportId}/accept`, by);
  }

  function reject(reportId: string, by = admin) {
    return api('post', `admin/reports/${reportId}/reject`, by);
  }

  // * reports the thing and has the admin accept it
  async function block(targetType: string, targetId: string) {
    await accept(await report(reporter, targetType, targetId)).expect(204);
  }

  async function ratingOf({ id }: Person) {
    const user = await prisma.user.findUniqueOrThrow({ where: { id } });
    return user.rating;
  }

  function mediaRow(id = mediaId) {
    return prisma.media.findUniqueOrThrow({
      where: { id },
      select: { averageRating: true, ratingCount: true, rankScore: true },
    });
  }

  function login(person: Person, password = PASSWORD) {
    return api('post', 'auth/login').send({
      username: person.username,
      password,
    });
  }

  async function connect(token?: string) {
    const socket = io(await app.getUrl(), {
      path: SOCKET_PATH,
      auth: { token },
      transports: ['websocket'],
      reconnection: false,
    });
    sockets.push(socket);

    await new Promise<void>((resolve, rejectWith) => {
      socket.once('connect', () => resolve());
      socket.once('connect_error', rejectWith);
    });
    return socket;
  }

  function nextEvent(socket: Socket, event: string) {
    return new Promise<Body>((resolve, rejectWith) => {
      const timer = setTimeout(
        () => rejectWith(new Error(`no "${event}" event`)),
        3000,
      );
      socket.once(event, (payload: Body) => {
        clearTimeout(timer);
        resolve(payload);
      });
    });
  }

  describe('reporting', () => {
    it('refuses yourself, your own content, admins, private lists and repeats', async () => {
      const send = (person: Person, targetType: string, targetId: string) =>
        api('post', 'reports', person).send({
          targetType,
          targetId,
          reason: 'SPAM',
        });

      await send(author, 'REVIEW', reviewId).expect(400);
      await send(author, 'LIST', listId).expect(400);
      await send(author, 'MEDIA', mediaId).expect(400);
      await send(author, 'USER', author.id).expect(400);
      await send(reporter, 'USER', admin.id).expect(400);
      await send(reporter, 'REVIEW', 'missing').expect(404);
      await api('post', 'reports')
        .send({ targetType: 'MEDIA', targetId: mediaId, reason: 'SPAM' })
        .expect(401);

      await send(reporter, 'REVIEW', reviewId).expect(201);
      const again = await send(reporter, 'REVIEW', reviewId).expect(409);
      expect(again.body).toMatchObject({ code: 'ALREADY_REPORTED' });

      await prisma.userList.update({
        where: { id: listId },
        data: { isPublic: false },
      });
      await send(reporter, 'LIST', listId).expect(404);
    });
  });

  describe('accepting a report', () => {
    it('hides the review, moves the ratings, recalculates the average and notifies', async () => {
      const first = await report(reporter, 'REVIEW', reviewId, 'HATE');
      await report(fan, 'REVIEW', reviewId);
      expect(await mediaRow()).toMatchObject({
        averageRating: 5,
        ratingCount: 2,
      });
      const socket = await connect(author.token);
      const pushed = nextEvent(socket, 'notification:new');

      await accept(first).expect(204);

      expect(await ratingOf(author)).toBe(-50);
      expect(await ratingOf(reporter)).toBe(15);
      expect(await ratingOf(fan)).toBe(15);
      expect(await mediaRow()).toEqual({
        averageRating: 8,
        ratingCount: 1,
        rankScore: (8 + 30) / 6,
      });
      expect(await prisma.report.count({ where: { status: 'ACCEPTED' } })).toBe(
        2,
      );
      // * hidden, not deleted
      expect(await prisma.review.count()).toBe(2);

      const notification = {
        type: 'CONTENT_BLOCKED',
        data: {
          targetType: 'REVIEW',
          targetTitle: 'Review of Inception',
          reason: 'HATE',
          ratingDelta: -50,
          canAppeal: true,
        },
      };
      expect(await pushed).toMatchObject(notification);
      expect(await get('notifications', author)).toMatchObject({
        total: 1,
        items: [notification],
      });
      expect(await get('notifications/unread-count', author)).toEqual({
        count: 1,
      });
    });

    it('removes the review from every read and locks it for its author', async () => {
      await api('put', `reviews/${reviewId}/favorite`, fan).expect(204);
      await block('REVIEW', reviewId);

      const others = { items: [{ user: { username: 'fanboy' } }] };
      expect(await get(`media/${mediaId}/reviews`)).toMatchObject({
        ...others,
        total: 1,
      });
      expect(await get('reviews/latest')).toHaveLength(1);
      expect(await get('reviews/user/author')).toMatchObject({ total: 0 });
      expect(await get('reviews/favorites', fan)).toMatchObject({ total: 0 });
      expect(await get(`media/${mediaId}/reviews/me`, author)).toEqual({
        review: null,
        isBlocked: true,
      });
      await api('put', `reviews/${reviewId}/like`, fan).expect(404);

      const edit = await api('put', `media/${mediaId}/reviews/me`, author)
        .send({ rating: 10 })
        .expect(403);
      expect(edit.body).toMatchObject({ code: 'CONTENT_BLOCKED' });
      await api('delete', `media/${mediaId}/reviews/me`, author).expect(403);
      expect(await mediaRow()).toMatchObject({ ratingCount: 1 });
    });

    it('removes a list from every read', async () => {
      await api('put', `lists/${listId}/favorite`, fan).expect(204);
      await block('LIST', listId);

      expect(await get('lists')).toMatchObject({ total: 0 });
      expect(await get('lists/user/author')).toMatchObject({ total: 0 });
      expect(await get('lists/favorites', fan)).toMatchObject({ total: 0 });
      expect(await get('lists/me', author)).toEqual({ items: [] });
      await api('get', `lists/${listId}`).expect(404);
      await api('get', `lists/${listId}`, author).expect(404);
      await api('get', `lists/${listId}/items`, author).expect(404);
      await api('put', `lists/${listId}`, author)
        .send({ name: 'Again', isPublic: true })
        .expect(404);
      await api('delete', `lists/${listId}`, author).expect(404);
      await api('put', `lists/${listId}/like`, fan).expect(404);
    });

    it('removes a title from the catalog, cached lists included', async () => {
      await prisma.mediaStatus.create({
        data: { userId: fan.id, mediaId, status: 'COMPLETED' },
      });
      // * fills the redis cache
      await get('media?limit=7');
      await get('media/random-top');
      expect((await get('media?limit=7')).total).toBe(1);

      await block('MEDIA', mediaId);

      expect(await get('media?limit=7')).toMatchObject({ total: 0 });
      expect(await get('media/random-top')).toEqual([]);
      expect(await get('media/search-by-title?searchQuery=Incep')).toEqual([]);
      await api('get', `media/${mediaId}`).expect(404);
      await api('get', `media/${mediaId}/details`).expect(404);
      expect(await get(`media/${mediaId}/reviews`)).toMatchObject({
        total: 0,
      });
      expect(await get('reviews/latest')).toEqual([]);
      expect(await get('reviews/user/fanboy')).toMatchObject({ total: 0 });
      expect(await get('statuses/user/fanboy')).toMatchObject({ total: 0 });
      expect(await get(`media/${mediaId}/status/me`, fan)).toEqual({
        status: null,
      });
      // * its only title is gone, so the list leaves the public feed
      expect(await get('lists')).toMatchObject({ total: 0 });
      expect(await get(`lists/${listId}`)).toMatchObject({
        itemsCount: 0,
        previewImages: [],
      });
      expect(await get(`lists/${listId}/items`)).toMatchObject({ total: 0 });

      await api('put', `media/${mediaId}/reviews/me`, reporter)
        .send({ rating: 5 })
        .expect(404);
      await api('put', `media/${mediaId}/status/me`, reporter)
        .send({ status: 'PLANNED' })
        .expect(404);
      await api('put', `lists/${listId}/items/${mediaId}`, author).expect(404);

      const suggested = await api('post', 'media/missing-media', fan)
        .send({ externalId: '1', type: 'MOVIE', platform: 'TMDB' })
        .expect(403);
      expect(suggested.body).toMatchObject({ code: 'CONTENT_BLOCKED' });

      // * the background sync refreshes it without bringing it back
      await app.get(MediaRepository).updateExternalData(mediaId, {
        title: 'Inception',
        description: 'new',
        imageUrl: null,
        releaseDate: null,
        externalRating: 8,
      });
      await api('get', `media/${mediaId}`).expect(404);
      expect(await ratingOf(author)).toBe(-50);
    });

    it('penalizes nobody for a title that no user suggested', async () => {
      const orphan = await createMedia('Orphan', '2');

      await block('MEDIA', orphan.id);

      expect(await prisma.sanction.findFirstOrThrow()).toMatchObject({
        userId: null,
        ratingPenalty: 0,
      });
      expect(
        await prisma.notification.count({ where: { type: 'CONTENT_BLOCKED' } }),
      ).toBe(0);
      expect(await ratingOf(reporter)).toBe(15);
    });

    // * several rounds: one could pass by luck
    it.each([1, 2, 3])(
      'applies the penalty once when two admins resolve at the same time (%i)',
      async () => {
        const first = await report(reporter, 'REVIEW', reviewId);
        const second = await report(fan, 'REVIEW', reviewId);

        const results = await Promise.all([
          accept(first, admin),
          accept(second, admin2),
          accept(first, admin2),
        ]);

        expect(results.map((r) => r.status).sort()).toEqual([204, 409, 409]);
        expect(await ratingOf(author)).toBe(-50);
        expect(await ratingOf(reporter)).toBe(15);
        expect(await ratingOf(fan)).toBe(15);
        expect(await prisma.sanction.count()).toBe(1);
        expect(
          await prisma.notification.count({
            where: { type: 'CONTENT_BLOCKED' },
          }),
        ).toBe(1);
        await accept(first).expect(409);
        await reject(first).expect(409);
      },
    );

    it('never both accepts and rejects the same report', async () => {
      const id = await report(reporter, 'REVIEW', reviewId);

      const results = await Promise.all([accept(id), reject(id, admin2)]);

      expect(results.map((r) => r.status).sort()).toEqual([204, 409]);
      const accepted = results[0].status === 204;
      expect(await ratingOf(reporter)).toBe(accepted ? 15 : -10);
      expect(await ratingOf(author)).toBe(accepted ? -50 : 0);
    });
  });

  describe('rejecting a report', () => {
    it('costs only that reporter and leaves the rest alone', async () => {
      const first = await report(reporter, 'REVIEW', reviewId);
      await report(fan, 'REVIEW', reviewId);

      await reject(first).expect(204);
      await reject(first).expect(409);
      await reject('missing').expect(404);

      expect(await ratingOf(reporter)).toBe(-10);
      expect(await ratingOf(fan)).toBe(0);
      expect(await ratingOf(author)).toBe(0);
      expect(await prisma.report.count({ where: { status: 'PENDING' } })).toBe(
        1,
      );
      expect(await get(`media/${mediaId}/reviews`)).toMatchObject({
        total: 2,
      });
    });
  });

  describe('telling the reporters', () => {
    async function listOf(owner: Person) {
      return prisma.userList.create({
        data: { name: 'Reported', isPublic: true, userId: owner.id },
      });
    }

    async function notificationsOf({ id }: Person) {
      return prisma.notification.findMany({ where: { userId: id } });
    }

    it('rejects every pending report at once, once', async () => {
      const [admin, owner, first, second] = await Promise.all([
        createUser('ra_admin', 'ADMIN'),
        createUser('ra_owner'),
        createUser('ra_first'),
        createUser('ra_second'),
      ]);
      const list = await listOf(owner);
      await report(first, 'LIST', list.id);
      await report(second, 'LIST', list.id);

      const rejectAll = (person: Person) =>
        request(app.getHttpServer())
          .post(`/api/v1/admin/targets/LIST/${list.id}/reject-all`)
          .set('Authorization', `Bearer ${person.token}`);

      await rejectAll(first).expect(403);
      await rejectAll(admin).expect(204);
      await rejectAll(admin).expect(409);

      for (const reporter of [first, second]) {
        expect(await ratingOf(reporter)).toBe(-10);
        expect(await notificationsOf(reporter)).toEqual([
          expect.objectContaining({ type: 'REPORT_REJECTED' }),
        ]);
      }
      expect(await ratingOf(owner)).toBe(0);
    });

    it('notifies every reporter when a report is accepted', async () => {
      const [admin, owner, first, second] = await Promise.all([
        createUser('na_admin', 'ADMIN'),
        createUser('na_owner'),
        createUser('na_first'),
        createUser('na_second'),
      ]);
      const list = await listOf(owner);
      await report(first, 'LIST', list.id);
      await report(second, 'LIST', list.id);
      const { id } = await prisma.report.findFirstOrThrow({
        where: { targetId: list.id },
      });

      await request(app.getHttpServer())
        .post(`/api/v1/admin/reports/${id}/accept`)
        .set('Authorization', `Bearer ${admin.token}`)
        .expect(204);

      for (const reporter of [first, second]) {
        expect(await notificationsOf(reporter)).toEqual([
          expect.objectContaining({ type: 'REPORT_ACCEPTED' }),
        ]);
      }
    });
  });

  describe('deleting reported content', () => {
    it('drops its pending reports and tells the admins', async () => {
      await report(reporter, 'REVIEW', reviewId);
      await report(reporter, 'LIST', listId);
      const socket = await connect(admin.token);

      let changed = nextEvent(socket, 'reports:changed');
      await api('delete', `media/${mediaId}/reviews/me`, author).expect(204);
      expect(await changed).toEqual({
        targetType: 'REVIEW',
        targetId: reviewId,
        counts: { total: 0, lastHour: 0, lastDay: 0 },
      });

      changed = nextEvent(socket, 'reports:changed');
      await api('delete', `lists/${listId}`, author).expect(204);
      expect(await changed).toMatchObject({ targetType: 'LIST' });

      expect(await prisma.report.count()).toBe(0);
    });
  });

  describe('a ban', () => {
    it('cuts the user off immediately', async () => {
      const session = await login(author).expect(200);
      const cookie = (session.get('Set-Cookie') ?? [])
        .join('; ')
        .match(`${REFRESH_TOKEN_COOKIE_NAME}=[^;]+`)![0];
      // * the answer "not banned" is now cached
      await api('get', 'user/profile', author).expect(200);

      const socket = await connect(author.token);
      const disconnected = new Promise((resolve) =>
        socket.once('disconnect', resolve),
      );

      await block('USER', author.id);

      await disconnected;
      await expect(connect(author.token)).rejects.toThrow('ACCOUNT_BANNED');

      const refused = await api('get', 'user/profile', author).expect(401);
      expect(refused.body).toMatchObject({ code: 'ACCOUNT_BANNED' });
      // * routes where logging in is optional refuse the token too
      await api('get', 'lists', author).expect(401);
      await api('put', `media/${mediaId}/status/me`, author)
        .send({ status: 'PLANNED' })
        .expect(401);

      expect(
        await prisma.refreshToken.count({ where: { userId: author.id } }),
      ).toBe(0);
      await api('post', 'auth/refresh').set('Cookie', cookie).expect(401);

      const blocked = await login(author).expect(403);
      expect(blocked.body).toMatchObject({
        code: 'ACCOUNT_BANNED',
        reason: 'SPAM',
        appealStatus: null,
      });
      expect(blocked.get('Set-Cookie')).toBeUndefined();
      // * a wrong password doesn't reveal the ban
      await login(author, 'Wr0ng!password').expect(400);
      expect(await ratingOf(author)).toBe(-50);
      // * no notification: the login page tells them
      expect(
        await prisma.notification.count({ where: { type: 'CONTENT_BLOCKED' } }),
      ).toBe(0);
    });

    it("doesn't give a session through a password reset", async () => {
      await block('USER', author.id);
      await api('post', 'auth/password/forgot')
        .send({ email: 'author@test.com' })
        .expect(204);

      const res = await api('post', 'auth/password/reset')
        .send({
          token: mail.lastToken('author@test.com'),
          password: 'An0ther!password',
        })
        .expect(403);

      expect(res.body).toMatchObject({ code: 'ACCOUNT_BANNED' });
      expect(await prisma.refreshToken.count()).toBe(0);
    });

    it("hides everything the user wrote and doesn't count their ratings", async () => {
      await prisma.mediaStatus.create({
        data: { userId: author.id, mediaId, status: 'COMPLETED' },
      });
      await api('put', 'user/profile/fanboy/follow', author).expect(204);
      await api('put', 'user/profile/author/follow', fan).expect(204);
      const fanReview = await prisma.review.findFirstOrThrow({
        where: { userId: fan.id },
      });
      await api('put', `reviews/${fanReview.id}/like`, author).expect(204);
      expect(await get('media?limit=9')).toMatchObject({
        items: [{ averageRating: 5 }],
      });

      await block('USER', author.id);

      expect(await mediaRow()).toMatchObject({
        averageRating: 8,
        ratingCount: 1,
      });
      // * the cached catalog has the new average, and the title they
      // * suggested stays
      expect(await get('media?limit=9')).toMatchObject({
        items: [{ averageRating: 8 }],
      });
      await api('get', `media/${mediaId}`).expect(200);

      expect(await get('user/profile/author')).toEqual({
        id: null,
        username: 'author',
        displayName: null,
        avatarUrl: null,
        bannerUrl: null,
        createdAt: null,
        rating: 0,
        followersCount: 0,
        followingCount: 0,
        isFollowedByMe: false,
        isBanned: true,
      });
      expect(await get(`media/${mediaId}/reviews`)).toMatchObject({
        total: 1,
        items: [{ likeCount: 0 }],
      });
      expect(await get('reviews/latest')).toHaveLength(1);
      expect(await get('reviews/user/author')).toMatchObject({ total: 0 });
      expect(await get('statuses/user/author')).toMatchObject({ total: 0 });
      expect(await get('lists/user/author')).toMatchObject({ total: 0 });
      expect(await get('lists')).toMatchObject({ total: 0 });
      await api('get', `lists/${listId}`).expect(404);
      await api('put', `reviews/${reviewId}/like`, fan).expect(404);
      await api('put', 'user/profile/author/follow', reporter).expect(404);
      await api('get', 'user/profile/author/followers').expect(404);
      expect(await get('user/profile/fanboy')).toMatchObject({
        followersCount: 0,
        followingCount: 0,
      });
      expect(await get('user/profile/fanboy/followers')).toMatchObject({
        total: 0,
      });
      expect(await get('user/profile/fanboy/following')).toMatchObject({
        total: 0,
      });

      // * a review that slips in after the ban doesn't count either
      const other = await createMedia('Other', '3');
      await prisma.review.create({
        data: { userId: author.id, mediaId: other.id, rating: 1 },
      });
      expect(await mediaRow(other.id)).toMatchObject({ ratingCount: 0 });
    });

    it('keeps the counters right when a banned user is deleted', async () => {
      await block('USER', author.id);

      await prisma.user.delete({ where: { id: author.id } });

      expect(await mediaRow()).toMatchObject({
        averageRating: 8,
        ratingCount: 1,
      });
    });
  });

  describe('appeals', () => {
    const text = 'This was a misunderstanding, please check again';

    async function firstAppealId() {
      const { items } = await get('admin/appeals?status=PENDING', admin);
      return (items as { id: string }[])[0].id;
    }

    it('lifts a ban and restores everything', async () => {
      await block('USER', author.id);
      const appeal = (body: object) => api('post', 'appeals/ban').send(body);
      const credentials = { username: 'author', password: PASSWORD, text };

      await appeal({ ...credentials, password: 'Wr0ng!password' }).expect(400);
      await appeal({ ...credentials, username: 'fanboy' }).expect(400);
      const socket = await connect(admin.token);
      const changed = nextEvent(socket, 'appeals:changed');
      await appeal(credentials).expect(201);
      await changed;
      const again = await appeal(credentials).expect(409);
      expect(again.body).toMatchObject({ code: 'ALREADY_APPEALED' });
      expect((await login(author).expect(403)).body).toMatchObject({
        appealStatus: 'PENDING',
      });

      const id = await firstAppealId();
      const results = await Promise.all([
        api('post', `admin/appeals/${id}/approve`, admin),
        api('post', `admin/appeals/${id}/approve`, admin2),
      ]);
      expect(results.map((r) => r.status).sort()).toEqual([204, 409]);

      expect(await ratingOf(author)).toBe(0);
      expect(await ratingOf(reporter)).toBe(15);
      expect(await mediaRow()).toMatchObject({
        averageRating: 5,
        ratingCount: 2,
      });
      await login(author).expect(200);
      await api('get', 'user/profile', author).expect(200);
      expect(await get('user/profile/author')).toMatchObject({
        isBanned: false,
        displayName: 'author',
      });
      expect(await get('reviews/user/author')).toMatchObject({ total: 1 });
      expect(await get('lists/user/author')).toMatchObject({ total: 1 });
      expect(await get('notifications', author)).toMatchObject({
        items: [{ type: 'APPEAL_APPROVED', data: { ratingDelta: 50 } }],
      });
    });

    it('shows a rejected ban appeal at login', async () => {
      await block('USER', author.id);
      await api('post', 'appeals/ban')
        .send({ username: 'author', password: PASSWORD, text })
        .expect(201);

      await api(
        'post',
        `admin/appeals/${await firstAppealId()}/reject`,
        admin,
      ).expect(204);

      expect((await login(author).expect(403)).body).toMatchObject({
        appealStatus: 'REJECTED',
      });
    });

    it('brings hidden content back', async () => {
      await block('REVIEW', reviewId);
      const { items } = await get('notifications', author);
      const { sanctionId } = (items as Body[])[0].data as {
        sanctionId: string;
      };

      await api('post', 'appeals', fan).send({ sanctionId, text }).expect(404);
      await api('post', 'appeals', author)
        .send({ sanctionId, text: 'short' })
        .expect(400);
      await api('post', 'appeals', author)
        .send({ sanctionId, text })
        .expect(201);
      await api('post', 'appeals', author)
        .send({ sanctionId, text })
        .expect(409);
      expect(await get('notifications', author)).toMatchObject({
        items: [{ appealStatus: 'PENDING', data: { canAppeal: false } }],
      });
      expect(await get('admin/appeals', admin)).toMatchObject({
        total: 1,
        items: [
          {
            text,
            status: 'PENDING',
            user: { username: 'author' },
            sanction: { targetType: 'REVIEW', ratingPenalty: 50 },
          },
        ],
      });

      await api(
        'post',
        `admin/appeals/${await firstAppealId()}/approve`,
        admin,
      ).expect(204);

      expect(await ratingOf(author)).toBe(0);
      expect(await ratingOf(reporter)).toBe(15);
      expect(await mediaRow()).toMatchObject({
        averageRating: 5,
        ratingCount: 2,
      });
      expect(await get(`media/${mediaId}/reviews`)).toMatchObject({
        total: 2,
      });
    });

    it('keeps the content hidden when rejected', async () => {
      await block('LIST', listId);
      const sanction = await prisma.sanction.findFirstOrThrow();
      await api('post', 'appeals', author)
        .send({ sanctionId: sanction.id, text })
        .expect(201);
      const id = await firstAppealId();

      await api('post', `admin/appeals/${id}/reject`, admin).expect(204);
      await api('post', `admin/appeals/${id}/approve`, admin).expect(409);

      await api('get', `lists/${listId}`).expect(404);
      expect(await ratingOf(author)).toBe(-50);
      const { items } = await get('notifications', author);
      expect((items as Body[]).map((n) => n.type as string)).toEqual([
        'APPEAL_REJECTED',
        'CONTENT_BLOCKED',
      ]);
    });
  });

  describe('notifications', () => {
    it('are marked read one by one or all at once, only by their owner', async () => {
      await block('REVIEW', reviewId);
      await block('LIST', listId);
      const { items } = await get('notifications', author);
      const [{ id }] = items as { id: string }[];

      await api('put', `notifications/${id}/read`, fan).expect(404);
      await api('put', `notifications/${id}/read`, author).expect(204);
      await api('put', `notifications/${id}/read`, author).expect(204);
      expect(await get('notifications/unread-count', author)).toEqual({
        count: 1,
      });

      await api('put', 'notifications/read-all', author).expect(204);
      expect(await get('notifications/unread-count', author)).toEqual({
        count: 0,
      });
      expect(await get('notifications', fan)).toMatchObject({ total: 0 });
      await api('get', 'notifications').expect(401);
    });
  });

  describe('websocket', () => {
    it('refuses a missing or bad token', async () => {
      await expect(connect()).rejects.toThrow('UNAUTHORIZED');
      await expect(connect('garbage')).rejects.toThrow('UNAUTHORIZED');
    });

    it('sends report counts to admins only', async () => {
      const adminSocket = await connect(admin.token);
      const userSocket = await connect(fan.token);
      const leaked = jest.fn();
      userSocket.on('reports:changed', leaked);

      const changed = nextEvent(adminSocket, 'reports:changed');
      await report(reporter, 'MEDIA', mediaId);

      expect(await changed).toEqual({
        targetType: 'MEDIA',
        targetId: mediaId,
        counts: { total: 1, lastHour: 1, lastDay: 1 },
      });
      expect(leaked).not.toHaveBeenCalled();
    });
  });

  describe('admin api', () => {
    it('is closed to guests and ordinary users', async () => {
      const id = await report(reporter, 'REVIEW', reviewId);

      for (const [method, path] of [
        ['get', 'admin/reports'],
        ['get', 'admin/targets/REVIEW'],
        ['get', `admin/targets/REVIEW/${reviewId}`],
        ['get', `admin/targets/REVIEW/${reviewId}/reports`],
        ['post', `admin/reports/${id}/accept`],
        ['post', `admin/reports/${id}/reject`],
        ['get', 'admin/appeals'],
        ['post', 'admin/appeals/any/approve'],
        ['post', 'admin/appeals/any/reject'],
      ] as const) {
        await api(method, path).expect(401);
        await api(method, path, fan).expect(403);
      }
      expect(await prisma.report.count({ where: { status: 'PENDING' } })).toBe(
        1,
      );
    });

    it('ranks, searches and filters the reported titles', async () => {
      const old = (await createMedia('Old news', '2')).id;
      const fresh = (await createMedia('Fresh 100%', '3')).id;
      const reportAt = async (
        targetId: string,
        person: Person,
        hoursAgo: number,
        reason: 'SPAM' | 'NSFW' = 'SPAM',
      ) =>
        prisma.report.create({
          data: {
            targetType: 'MEDIA',
            targetId,
            reporterId: person.id,
            reason,
            createdAt: new Date(Date.now() - hoursAgo * HOUR_MS),
          },
        });
      // * old: 3 reports, all days ago. mediaId: 2 today. fresh: 1 just now
      await reportAt(old, reporter, 50);
      await reportAt(old, fan, 60);
      await reportAt(old, author, 70);
      await reportAt(mediaId, reporter, 3, 'NSFW');
      await reportAt(mediaId, fan, 5);
      await reportAt(fresh, reporter, 0.1);

      const order = async (query: string) => {
        const { items } = await get(`admin/targets/MEDIA?${query}`, admin);
        return (items as { targetId: string }[]).map((i) => i.targetId);
      };

      expect(await order('')).toEqual([mediaId, fresh, old]);
      expect(await order('sort=hour')).toEqual([fresh, mediaId, old]);
      expect(await order('sort=total')).toEqual([old, mediaId, fresh]);
      expect(await order('sort=newest')).toEqual([fresh, mediaId, old]);
      expect(await order('reason=NSFW')).toEqual([mediaId]);
      expect(await order('search=old')).toEqual([old]);
      // * "%" is searched for literally
      expect(await order('search=%25')).toEqual([fresh]);
      expect(await order('mediaType=BOOK')).toEqual([]);
      expect(await order('sort=total&limit=1&page=2')).toEqual([mediaId]);

      const page = await get('admin/targets/MEDIA', admin);
      expect(page).toMatchObject({ total: 3, totalPages: 1 });
      expect((page.items as Body[])[0]).toMatchObject({
        title: 'Inception',
        author: 'author',
        subtitle: 'MOVIE',
        counts: { total: 2, lastHour: 0, lastDay: 2 },
      });
      const latest = new Date(
        (page.items as Body[])[0].latestReportAt as string,
      );
      expect(
        Math.abs(Date.now() - 3 * HOUR_MS - latest.getTime()),
      ).toBeLessThan(60_000);
    });

    it('describes every kind of target and lists its reports', async () => {
      await report(reporter, 'MEDIA', mediaId);
      await report(reporter, 'REVIEW', reviewId);
      await report(reporter, 'LIST', listId);
      await report(reporter, 'USER', author.id);

      for (const [type, id, expected] of [
        ['MEDIA', mediaId, { title: 'Inception', mediaId }],
        [
          'REVIEW',
          reviewId,
          { description: 'Awful stuff', rating: 2, mediaId },
        ],
        ['LIST', listId, { title: 'Watch these', itemsCount: 1 }],
        ['USER', author.id, { title: 'author', reviewsCount: 1 }],
      ] as const) {
        expect(await get(`admin/targets/${type}`, admin)).toMatchObject({
          total: 1,
          items: [{ targetId: id, author: 'author' }],
        });
        expect(
          await get(`admin/targets/${type}?search=author`, admin),
        ).toMatchObject({ total: 1 });
        expect(await get(`admin/targets/${type}/${id}`, admin)).toMatchObject({
          ...expected,
          author: { username: 'author' },
          isHidden: false,
          counts: { total: 1 },
        });
        expect(
          await get(`admin/targets/${type}/${id}/reports`, admin),
        ).toMatchObject({
          items: [{ reporter: { username: 'reporter' } }],
          nextCursor: null,
        });
      }

      expect(await get('admin/reports', admin)).toMatchObject({ total: 4 });
      expect(
        await get('admin/reports?targetType=LIST&status=PENDING', admin),
      ).toMatchObject({ total: 1, items: [{ targetTitle: 'Watch these' }] });
      await api('get', 'admin/targets/MEDIA/missing', admin).expect(404);
      await api('get', 'admin/targets/NOPE', admin).expect(400);
    });

    it('pages through reports by cursor, even while they are being resolved', async () => {
      const ids = [
        await report(reporter, 'MEDIA', mediaId),
        await report(fan, 'MEDIA', mediaId),
        await report(admin2, 'MEDIA', mediaId),
      ].reverse();
      const path = `admin/targets/MEDIA/${mediaId}/reports?limit=2`;

      const first = await get(path, admin);
      expect((first.items as Body[]).map((r) => r.id as string)).toEqual(
        ids.slice(0, 2),
      );
      // * the report the cursor points at goes away
      await reject(ids[1]).expect(204);

      const second = await get(
        `${path}&cursor=${first.nextCursor as string}`,
        admin,
      );
      expect(second).toMatchObject({
        items: [{ id: ids[2] }],
        nextCursor: null,
      });
    });
  });

  describe('cleanup', () => {
    it('deletes reports resolved more than 24 hours ago', async () => {
      const resolved = async (person: Person, hoursAgo: number) => {
        const id = await report(person, 'MEDIA', mediaId);
        await prisma.report.update({
          where: { id },
          data: {
            status: 'REJECTED',
            resolvedAt: new Date(Date.now() - hoursAgo * HOUR_MS),
          },
        });
        return id;
      };
      await resolved(reporter, 25);
      const recent = await resolved(fan, 23);
      const pending = await report(admin2, 'MEDIA', mediaId);
      await prisma.report.update({
        where: { id: pending },
        data: { createdAt: new Date(Date.now() - 100 * HOUR_MS) },
      });

      await app.get(ReportCleanupService).cleanUp();

      const left = await prisma.report.findMany({ select: { id: true } });
      expect(left.map((r) => r.id).sort()).toEqual([recent, pending].sort());
    });

    it('is scheduled in redis on start', async () => {
      const queue = app.get<Queue>(getQueueToken(REPORT_CLEANUP_QUEUE));

      const scheduler = await queue.getJobScheduler(
        REPORT_CLEANUP_SCHEDULER_ID,
      );

      expect(scheduler?.every).toBe(REPORT_CLEANUP_INTERVAL_MS);
    });
  });
});
