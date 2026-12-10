import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { MyJwtService } from '@/core/modules/jwt/my-jwt.service';
import { createTestApp } from '@test/helpers/create-test-app';
import { resetDb } from '@test/helpers/reset-db';

describe('user lists', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let jwt: MyJwtService;

  let movieId: string;
  let aliceToken: string;
  let bobToken: string;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    jwt = app.get(MyJwtService);
  });

  beforeEach(async () => {
    await resetDb(prisma);

    const movie = await prisma.media.create({
      data: {
        title: 'Inception',
        type: 'MOVIE',
        platform: 'TMDB',
        externalId: '1',
        imageUrl: 'https://example.com/inception.jpg',
      },
    });
    movieId = movie.id;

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

  function api(
    method: 'get' | 'post' | 'put' | 'delete',
    path: string,
    token?: string,
  ) {
    const req = request(app.getHttpServer())
      [method](`/api/v1/${path}`)
      .set('X-Internal-Secret', process.env.INTERNAL_PROXY_SECRET ?? '');
    return token ? req.set('Authorization', `Bearer ${token}`) : req;
  }

  async function createList(isPublic: boolean) {
    const res = await api('post', 'lists', aliceToken)
      .send({ name: '  Favorites ', isPublic })
      .expect(201);
    return (res.body as { id: string }).id;
  }

  it('requires a login to create or change a list', async () => {
    const id = await createList(true);

    await api('post', 'lists').send({ name: 'x', isPublic: true }).expect(401);
    await api('get', 'lists/me').expect(401);
    await api('delete', `lists/${id}`).expect(401);
    await api('put', `lists/${id}/items/${movieId}`).expect(401);
  });

  it('validates the name and the visibility', async () => {
    await api('post', 'lists', aliceToken)
      .send({ name: '   ', isPublic: true })
      .expect(400);
    await api('post', 'lists', aliceToken).send({ name: 'x' }).expect(400);
    await api('post', 'lists', aliceToken)
      .send({ name: 'x'.repeat(101), isPublic: true })
      .expect(400);
  });

  it('adds and removes media, ignoring repeats', async () => {
    const id = await createList(true);
    const path = `lists/${id}/items/${movieId}`;

    await api('put', path, aliceToken).expect(204);
    await api('put', path, aliceToken).expect(204);

    const list = await api('get', `lists/${id}`).expect(200);
    expect(list.body).toMatchObject({
      name: 'Favorites',
      itemsCount: 1,
      previewImages: ['https://example.com/inception.jpg'],
      user: { username: 'alice' },
    });
    const items = await api('get', `lists/${id}/items`).expect(200);
    expect(items.body).toMatchObject({
      total: 1,
      items: [{ media: { id: movieId } }],
    });
    const mine = await api('get', `lists/me?mediaId=${movieId}`, aliceToken);
    expect(mine.body).toMatchObject({ items: [{ id, containsMedia: true }] });

    await api('delete', path, aliceToken).expect(204);
    await api('delete', path, aliceToken).expect(204);
    expect(await prisma.userListItem.count()).toBe(0);

    await api('put', `lists/${id}/items/missing`, aliceToken).expect(404);
  });

  it('shows a private list only to its owner', async () => {
    const id = await createList(false);
    await api('put', `lists/${id}/items/${movieId}`, aliceToken).expect(204);

    await api('get', `lists/${id}`, aliceToken).expect(200);
    await api('get', `lists/${id}/items`, aliceToken).expect(200);
    await api('get', `lists/${id}`).expect(404);
    await api('get', `lists/${id}/items`).expect(404);
    await api('get', `lists/${id}`, bobToken).expect(404);
    await api('get', `lists/${id}/items`, bobToken).expect(404);
    await api('get', `lists/${id}`, 'garbage').expect(401);

    const feed = await api('get', 'lists').expect(200);
    expect(feed.body).toMatchObject({ total: 0 });
    const profile = await api('get', 'lists/user/alice').expect(200);
    expect(profile.body).toMatchObject({ total: 0 });
  });

  it('puts only public lists with media into the feed', async () => {
    const id = await createList(true);
    const empty = await api('get', 'lists').expect(200);
    expect(empty.body).toMatchObject({ total: 0 });

    await api('put', `lists/${id}/items/${movieId}`, aliceToken).expect(204);
    const feed = await api('get', 'lists').expect(200);
    expect(feed.body).toMatchObject({ total: 1, items: [{ id }] });
  });

  it('edits a list and clears a removed description', async () => {
    const id = await createList(true);
    await api('put', `lists/${id}`, aliceToken)
      .send({ name: 'New', description: 'About', isPublic: false })
      .expect(200);

    const res = await api('put', `lists/${id}`, aliceToken)
      .send({ name: 'New', isPublic: false })
      .expect(200);
    expect(res.body).toMatchObject({
      name: 'New',
      description: null,
      isPublic: false,
    });
  });

  it("doesn't let others change a list", async () => {
    const id = await createList(true);

    await api('put', `lists/${id}`, bobToken)
      .send({ name: 'Hacked', isPublic: true })
      .expect(404);
    await api('put', `lists/${id}/items/${movieId}`, bobToken).expect(404);
    await api('delete', `lists/${id}/items/${movieId}`, bobToken).expect(404);
    await api('delete', `lists/${id}`, bobToken).expect(404);

    await api('delete', `lists/${id}`, aliceToken).expect(204);
    expect(await prisma.userList.count()).toBe(0);
  });
});
