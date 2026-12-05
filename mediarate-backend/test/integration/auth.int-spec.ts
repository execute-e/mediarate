import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { createTestApp } from '@test/helpers/create-test-app';
import { resetDb } from '@test/helpers/reset-db';
import { captureMail } from '@test/helpers/capture-mail';
import { REFRESH_TOKEN_COOKIE_NAME } from '@/core/modules/auth/const/cookies';
import { REFRESH_TOKEN_REUSE_GRACE_MS } from '@/core/modules/auth/const/tokens';

const USER = {
  username: 'alice',
  email: 'alice@test.com',
  password: 'Str0ng!password',
};

describe('auth', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let mail: ReturnType<typeof captureMail>;
  let testNumber = 0;

  // * starting the app is slow, so all the tests share one
  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    mail = captureMail(app);
  });

  beforeEach(async () => {
    testNumber++;
    await resetDb(prisma);
  });

  afterAll(async () => {
    await app.close();
  });

  // * every test has its own ip, otherwise the register limit
  // * (5 per hour for one ip) would fail the sixth test
  function http() {
    return request
      .agent(app.getHttpServer())
      .set('X-Internal-Secret', process.env.INTERNAL_PROXY_SECRET ?? '')
      .set('X-Client-IP', `10.0.0.${testNumber}`);
  }

  // * the refresh token is not in the body, only in the Set-Cookie header
  function getRefreshToken(res: request.Response) {
    const cookies = (res.get('Set-Cookie') ?? []).join('; ');
    const match = cookies.match(`${REFRESH_TOKEN_COOKIE_NAME}=([^;]+)`);

    return match?.[1] ?? '';
  }

  // * a full signup: register, then open the link from the email
  async function register() {
    await http().post('/api/v1/auth/register').send(USER).expect(201);

    const res = await http()
      .post('/api/v1/auth/verify-email')
      .send({ token: mail.lastToken(USER.email) })
      .expect(200);
    const { accessToken } = res.body as { accessToken: string };

    return { accessToken, refreshToken: getRefreshToken(res), json: res.text };
  }

  function refresh(refreshToken: string) {
    return http()
      .post('/api/v1/auth/refresh')
      .set('Cookie', `${REFRESH_TOKEN_COOKIE_NAME}=${refreshToken}`);
  }

  function logout(refreshToken: string) {
    return http()
      .post('/api/v1/auth/logout')
      .set('Cookie', `${REFRESH_TOKEN_COOKIE_NAME}=${refreshToken}`);
  }

  function getProfile(accessToken: string) {
    return http()
      .get('/api/v1/user/profile')
      .set('Authorization', `Bearer ${accessToken}`);
  }

  // * instead of waiting, pretend the tokens were revoked earlier
  async function passGraceWindow() {
    await prisma.refreshToken.updateMany({
      where: { revokedAt: { not: null } },
      data: {
        revokedAt: new Date(Date.now() - REFRESH_TOKEN_REUSE_GRACE_MS - 1000),
      },
    });
  }

  it('returns a new pair of tokens on refresh', async () => {
    const old = await register();

    const res = await refresh(old.refreshToken).expect(200);
    const { accessToken } = res.body as { accessToken: string };
    const refreshToken = getRefreshToken(res);

    expect(accessToken).not.toBe(old.accessToken);
    expect(refreshToken).not.toBe(old.refreshToken);

    // * and both new tokens really work
    await getProfile(accessToken).expect(200);
    await refresh(refreshToken).expect(200);
  });

  it('accepts two parallel refreshes with the same token', async () => {
    const { refreshToken } = await register();

    const responses = await Promise.all([
      refresh(refreshToken),
      refresh(refreshToken),
    ]);

    expect(responses.map((res) => res.status)).toEqual([200, 200]);
  });

  it('accepts an old refresh token within the grace window', async () => {
    const { refreshToken } = await register();
    await refresh(refreshToken).expect(200);

    await refresh(refreshToken).expect(200);
  });

  it('rejects an old refresh token after the grace window', async () => {
    const { refreshToken } = await register();
    await refresh(refreshToken).expect(200);

    await passGraceWindow();

    await refresh(refreshToken).expect(401);
  });

  it('rejects a refresh token used as an access token', async () => {
    const { refreshToken } = await register();

    await getProfile(refreshToken).expect(401);
  });

  it('rejects the refresh token right after logout', async () => {
    const { refreshToken } = await register();
    await logout(refreshToken).expect(204);

    await refresh(refreshToken).expect(401);
  });

  it('does not fail on logout with an unknown token', async () => {
    await logout('unknown').expect(204);
  });

  it('never returns the password or the refresh tokens', async () => {
    const { accessToken, refreshToken, json } = await register();
    const profile = await getProfile(accessToken).expect(200);

    expect(profile.body).toMatchObject({
      username: USER.username,
      email: USER.email,
    });

    // * both responses as plain text: after the signup and the profile
    for (const text of [json, profile.text]) {
      expect(text).not.toContain('password');
      expect(text).not.toContain('refreshToken');
      expect(text).not.toContain(refreshToken);
    }
  });
});
