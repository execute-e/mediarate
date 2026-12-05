import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { createTestApp } from '@test/helpers/create-test-app';
import { resetDb } from '@test/helpers/reset-db';
import { captureMail } from '@test/helpers/capture-mail';
import { REFRESH_TOKEN_COOKIE_NAME } from '@/core/modules/auth/const/cookies';
import {
  EMAIL_VERIFICATION_RESEND_COOLDOWN_MS,
  EMAIL_VERIFICATION_TTL_MS,
} from '@/core/modules/auth/const/tokens';
import { SignupCleanupService } from '@/core/modules/auth/services/signup-cleanup.service';

const USER = {
  username: 'alice',
  email: 'alice@test.com',
  password: 'Str0ng!password',
};

describe('email verification', () => {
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
    mail.send.mockClear();
    await resetDb(prisma);
  });

  afterAll(async () => {
    await app.close();
  });

  // * every test has its own ip, so the register limit (5 per hour) doesn't add up
  function http() {
    return request
      .agent(app.getHttpServer())
      .set('X-Internal-Secret', process.env.INTERNAL_PROXY_SECRET ?? '')
      .set('X-Client-IP', `10.0.1.${testNumber}`);
  }

  function register(body: object = USER) {
    return http().post('/api/v1/auth/register').send(body);
  }

  function verify(token: string) {
    return http().post('/api/v1/auth/verify-email').send({ token });
  }

  function login(password = USER.password) {
    return http()
      .post('/api/v1/auth/login')
      .send({ username: USER.username, password });
  }

  function resend(username = USER.username) {
    return http().post('/api/v1/auth/verify-email/resend').send({ username });
  }

  function findUser() {
    return prisma.user.findUnique({ where: { username: USER.username } });
  }

  // * pretend the account (and its links) were made this long ago
  async function ageSignup(ms: number) {
    const past = new Date(Date.now() - ms);
    await prisma.user.updateMany({ data: { createdAt: past } });
    await prisma.userToken.updateMany({
      data: {
        createdAt: past,
        expiresAt: new Date(past.getTime() + EMAIL_VERIFICATION_TTL_MS),
      },
    });
  }

  it('sends a link instead of logging in', async () => {
    const res = await register().expect(201);

    expect(res.body).toEqual({ email: USER.email });
    expect(res.get('Set-Cookie') ?? []).not.toContainEqual(
      expect.stringContaining(REFRESH_TOKEN_COOKIE_NAME),
    );
    expect(mail.sent()).toHaveLength(1);
    expect(mail.sent()[0]).toMatchObject({ to: USER.email });
    expect((await findUser())?.emailVerifiedAt).toBeNull();
  });

  it('refuses to log in before the email is confirmed', async () => {
    await register().expect(201);

    await login().expect(403);
    // * a wrong password says nothing about the account
    await login('Wr0ng!password').expect(400);
  });

  it('confirms the email and logs in by the link', async () => {
    await register().expect(201);

    const res = await verify(mail.lastToken(USER.email)).expect(200);

    expect(res.body).toHaveProperty('accessToken');
    expect(res.get('Set-Cookie')).toContainEqual(
      expect.stringContaining(REFRESH_TOKEN_COOKIE_NAME),
    );
    expect((await findUser())?.emailVerifiedAt).toBeInstanceOf(Date);
    await login().expect(200);
  });

  it('accepts a link only once', async () => {
    await register().expect(201);
    const token = mail.lastToken(USER.email);

    await verify(token).expect(200);
    await verify(token).expect(400);
  });

  it('rejects an expired link and a made-up one', async () => {
    await register().expect(201);
    await ageSignup(EMAIL_VERIFICATION_TTL_MS + 1000);

    await verify(mail.lastToken(USER.email)).expect(400);
    await verify('made-up-token').expect(400);
  });

  it('sends a new link, but not more often than the cooldown', async () => {
    await register().expect(201);
    const firstToken = mail.lastToken(USER.email);

    await resend().expect(204);
    expect(mail.sent()).toHaveLength(1);

    await ageSignup(EMAIL_VERIFICATION_RESEND_COOLDOWN_MS + 1000);
    await resend().expect(204);
    expect(mail.sent()).toHaveLength(2);

    // * any of the links works, then all of them are used up
    await verify(firstToken).expect(200);
    await verify(mail.lastToken(USER.email)).expect(400);
  });

  it('answers the same for unknown and confirmed users', async () => {
    await resend('nobody').expect(204);

    await register().expect(201);
    await verify(mail.lastToken(USER.email)).expect(200);
    await resend().expect(204);

    // * only the first email after register
    expect(mail.sent()).toHaveLength(1);
  });

  it('rejects temporary email addresses', async () => {
    const res = await register({
      ...USER,
      email: 'alice@mailinator.com',
    }).expect(400);

    expect(JSON.stringify(res.body)).toContain('Temporary email');
    expect(mail.sent()).toHaveLength(0);
  });

  it('undoes the signup when the email can not be sent', async () => {
    mail.send.mockRejectedValueOnce(new Error('resend is down'));

    await register().expect(503);

    expect(await findUser()).toBeNull();
    await register().expect(201);
  });

  it('frees the username of an abandoned signup', async () => {
    await register().expect(201);
    await ageSignup(EMAIL_VERIFICATION_TTL_MS + 1000);

    await register({ ...USER, email: 'alice2@test.com' }).expect(201);
    expect((await findUser())?.email).toBe('alice2@test.com');
  });

  it('keeps an unconfirmed account while its link still works', async () => {
    await register().expect(201);

    await register({ ...USER, email: 'alice2@test.com' }).expect(409);
  });

  it('hides the profile until the email is confirmed', async () => {
    await register().expect(201);
    await http().get(`/api/v1/user/profile/${USER.username}`).expect(404);

    await verify(mail.lastToken(USER.email)).expect(200);
    await http().get(`/api/v1/user/profile/${USER.username}`).expect(200);
  });

  it('cleans up only abandoned signups', async () => {
    await register().expect(201);
    await register({
      username: 'bob_fresh',
      email: 'bob@test.com',
      password: USER.password,
    }).expect(201);
    await ageSignup(EMAIL_VERIFICATION_TTL_MS + 1000);
    // * bob's account is old enough but asked for a new link recently
    await prisma.userToken.updateMany({
      where: { user: { username: 'bob_fresh' } },
      data: { expiresAt: new Date(Date.now() + 60_000) },
    });

    await app.get(SignupCleanupService).cleanUp();

    const left = await prisma.user.findMany({ select: { username: true } });
    expect(left).toEqual([{ username: 'bob_fresh' }]);
  });
});
