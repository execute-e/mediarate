import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { createTestApp } from '@test/helpers/create-test-app';
import { resetDb } from '@test/helpers/reset-db';
import { captureMail } from '@test/helpers/capture-mail';
import { REFRESH_TOKEN_COOKIE_NAME } from '@/core/modules/auth/const/cookies';
import { EMAIL_RESEND_COOLDOWN_MS } from '@/core/modules/auth/const/tokens';

const USER = {
  username: 'alice',
  email: 'alice@test.com',
  password: 'Str0ng!password',
};
const NEW_PASSWORD = 'N3w!password';

describe('password reset', () => {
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
    mail.send.mockClear();
    mail.send.mockResolvedValue(undefined);
  });

  afterAll(async () => {
    await app.close();
  });

  // * every test has its own ip, so the rate limits don't add up
  function http() {
    return request
      .agent(app.getHttpServer())
      .set('X-Internal-Secret', process.env.INTERNAL_PROXY_SECRET ?? '')
      .set('X-Client-IP', `10.0.2.${testNumber}`);
  }

  // * a signup with a confirmed email, returns its refresh cookie
  async function signUp() {
    await http().post('/api/v1/auth/register').send(USER).expect(201);
    const res = await http()
      .post('/api/v1/auth/verify-email')
      .send({ token: mail.lastToken(USER.email) })
      .expect(200);
    mail.send.mockClear();

    return res.get('Set-Cookie')!;
  }

  function forgot(email = USER.email) {
    return http().post('/api/v1/auth/password/forgot').send({ email });
  }

  function reset(token: string, password = NEW_PASSWORD) {
    return http().post('/api/v1/auth/password/reset').send({ token, password });
  }

  function login(username: string, password: string) {
    return http().post('/api/v1/auth/login').send({ username, password });
  }

  it('sends a link with the username to a confirmed account', async () => {
    await signUp();

    await forgot().expect(204);

    const [email] = mail.sent();
    expect(email.to).toBe(USER.email);
    expect(email.text).toContain(`Your username is ${USER.username}.`);
    expect(email.text).toMatch(/\/auth\/reset-password\?token=/);
  });

  it('finds the account by email in any case', async () => {
    await signUp();

    await forgot(' Alice@Test.com ').expect(204);

    expect(mail.sent()).toHaveLength(1);
  });

  it('answers the same and sends nothing for an unknown or unconfirmed email', async () => {
    await forgot('nobody@test.com').expect(204);

    await http().post('/api/v1/auth/register').send(USER).expect(201);
    mail.send.mockClear();
    await forgot().expect(204);

    expect(mail.sent()).toHaveLength(0);
  });

  it('sends at most one email a minute', async () => {
    await signUp();

    await forgot().expect(204);
    await forgot().expect(204);
    expect(mail.sent()).toHaveLength(1);

    await prisma.userToken.updateMany({
      data: { createdAt: new Date(Date.now() - EMAIL_RESEND_COOLDOWN_MS) },
    });
    await forgot().expect(204);
    expect(mail.sent()).toHaveLength(2);
  });

  it('answers the same when the email fails and lets ask again right away', async () => {
    await signUp();
    mail.send.mockRejectedValueOnce(new Error('resend is down'));

    await forgot().expect(204);
    expect(await prisma.userToken.count()).toBe(0);

    await forgot().expect(204);
    expect(mail.sent()).toHaveLength(2);
  });

  it('changes the password and logs in', async () => {
    await signUp();
    await forgot();

    const res = await reset(mail.lastToken(USER.email)).expect(200);

    const body = res.body as { user: object; accessToken: string };
    expect(body.user).toMatchObject({ username: USER.username });
    expect(body.user).not.toHaveProperty('password');
    expect(body.accessToken).toEqual(expect.any(String));
    expect(res.get('Set-Cookie')?.join()).toContain(REFRESH_TOKEN_COOKIE_NAME);

    await login(USER.username, USER.password).expect(400);
    await login(USER.username, NEW_PASSWORD).expect(200);
  });

  it('ends the sessions that were open before', async () => {
    const oldSession = await signUp();
    await forgot();

    await reset(mail.lastToken(USER.email)).expect(200);

    await http()
      .post('/api/v1/auth/refresh')
      .set('Cookie', oldSession)
      .expect(401);
  });

  it('works once', async () => {
    await signUp();
    await forgot();
    const token = mail.lastToken(USER.email);

    await reset(token).expect(200);
    await reset(token, 'An0ther!password').expect(400);

    await login(USER.username, NEW_PASSWORD).expect(200);
  });

  it('refuses an expired link', async () => {
    await signUp();
    await forgot();
    await prisma.userToken.updateMany({ data: { expiresAt: new Date() } });

    await reset(mail.lastToken(USER.email)).expect(400);
  });

  it('refuses a link from the confirmation email', async () => {
    await http().post('/api/v1/auth/register').send(USER).expect(201);

    await reset(mail.lastToken(USER.email)).expect(400);
  });

  it('refuses a weak password and keeps the link', async () => {
    await signUp();
    await forgot();
    const token = mail.lastToken(USER.email);

    await reset(token, 'weak').expect(400);

    await reset(token).expect(200);
  });

  it("doesn't tell on login whether the username exists", async () => {
    await signUp();

    const unknown = await login('bob_the_ghost', USER.password).expect(400);
    const wrong = await login(USER.username, 'Wr0ng!password').expect(400);

    expect(unknown.body).toEqual(wrong.body);
  });
});
