import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { MyJwtService } from '@/core/modules/jwt/my-jwt.service';
import { createTestApp } from '@test/helpers/create-test-app';
import { resetDb } from '@test/helpers/reset-db';

describe('media status', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let jwt: MyJwtService;

  let movieId: string;
  let tvId: string;
  let aliceToken: string;
  let bobToken: string;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    jwt = app.get(MyJwtService);
  });

  beforeEach(async () => {
    await resetDb(prisma);

    const [movie, tv] = await Promise.all([
      prisma.media.create({
        data: {
          title: 'Inception',
          type: 'MOVIE',
          platform: 'TMDB',
          externalId: '1',
        },
      }),
      prisma.media.create({
        data: { title: 'Dark', type: 'TV', platform: 'TMDB', externalId: '2' },
      }),
    ]);
    movieId = movie.id;
    tvId = tv.id;

    aliceToken = await createUser('alice');
    bobToken = await createUser('bob');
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
      },
    });
    return jwt.generate('access', { userId: user.id, role: user.role }, 60_000);
  }

  function api(method: 'get' | 'put' | 'delete', path: string, token?: string) {
    const req = request(app.getHttpServer())
      [method](`/api/v1/${path}`)
      .set('X-Internal-Secret', process.env.INTERNAL_PROXY_SECRET ?? '');
    return token ? req.set('Authorization', `Bearer ${token}`) : req;
  }

  it('requires a login to read or change my status', async () => {
    await api('get', `media/${movieId}/status/me`).expect(401);
    await api('put', `media/${movieId}/status/me`)
      .send({ status: 'PLANNED' })
      .expect(401);
    await api('delete', `media/${movieId}/status/me`).expect(401);
  });

  it('returns null before a status is set', async () => {
    const res = await api('get', `media/${movieId}/status/me`, aliceToken);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: null });
  });

  it('sets, changes and removes a status', async () => {
    const path = `media/${movieId}/status/me`;

    const created = await api('put', path, aliceToken).send({
      status: 'PLANNED',
    });
    expect(created.status).toBe(200);
    expect(created.body).toMatchObject({ status: 'PLANNED' });

    await api('put', path, aliceToken)
      .send({ status: 'COMPLETED' })
      .expect(200);
    const mine = await api('get', path, aliceToken);
    expect(mine.body).toMatchObject({ status: { status: 'COMPLETED' } });
    expect(await prisma.mediaStatus.count()).toBe(1);

    await api('delete', path, aliceToken).expect(204);
    await api('delete', path, aliceToken).expect(204);
    expect(await prisma.mediaStatus.count()).toBe(0);
  });

  it('rejects an unknown status and an unknown media', async () => {
    await api('put', `media/${movieId}/status/me`, aliceToken)
      .send({ status: 'WATCHING' })
      .expect(400);
    await api('put', 'media/missing/status/me', aliceToken)
      .send({ status: 'PLANNED' })
      .expect(404);
  });

  it('keeps statuses of different users apart', async () => {
    await api('put', `media/${movieId}/status/me`, aliceToken)
      .send({ status: 'DROPPED' })
      .expect(200);

    const bob = await api('get', `media/${movieId}/status/me`, bobToken);
    expect(bob.body).toEqual({ status: null });
  });

  it('lists a profile, optionally filtered by status', async () => {
    await api('put', `media/${movieId}/status/me`, aliceToken).send({
      status: 'COMPLETED',
    });
    await api('put', `media/${tvId}/status/me`, aliceToken).send({
      status: 'IN_PROGRESS',
    });

    const all = await api('get', 'statuses/user/alice').expect(200);
    expect(all.body).toMatchObject({
      total: 2,
      items: [{ media: { title: 'Dark' } }, { media: { title: 'Inception' } }],
    });

    const filtered = await api(
      'get',
      'statuses/user/alice?status=COMPLETED',
    ).expect(200);
    expect(filtered.body).toMatchObject({
      total: 1,
      items: [{ media: { id: movieId } }],
    });

    await api('get', 'statuses/user/alice?status=NOPE').expect(400);
    const bob = await api('get', 'statuses/user/bob').expect(200);
    expect(bob.body).toMatchObject({ total: 0, items: [] });
  });
});
