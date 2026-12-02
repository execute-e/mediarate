import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { MyJwtService } from './my-jwt.service';
import { UserAuthPayload } from './types/user-auth-payload';

const SECRETS = {
  JWT_ACCESS_SECRET: 'access-secret',
  JWT_REFRESH_SECRET: 'refresh-secret',
};

const MINUTE = 60 * 1000;

const payload: UserAuthPayload = { userId: 'user-1', role: 'USER' };

function createService(env: Record<string, string> = SECRETS) {
  return new MyJwtService(new JwtService({}), new ConfigService(env));
}

describe('MyJwtService', () => {
  let service: MyJwtService;

  // * runs before every test, so each test gets a fresh service
  beforeEach(() => {
    service = createService();
  });

  // * Date.now may be mocked in a test, this puts it back
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('verifies a token of the same kind', async () => {
    const token = await service.generate('access', payload, 15 * MINUTE);

    await expect(service.verify('access', token)).resolves.toMatchObject(
      payload,
    );
  });

  it('rejects a refresh token used as an access token', async () => {
    const refreshToken = await service.generate('refresh', payload, MINUTE);

    await expect(service.verify('access', refreshToken)).resolves.toBe(
      undefined,
    );
  });

  it('rejects an access token used as a refresh token', async () => {
    const accessToken = await service.generate('access', payload, MINUTE);

    await expect(service.verify('refresh', accessToken)).resolves.toBe(
      undefined,
    );
  });

  it('creates a unique token every time', async () => {
    const [first, second] = await Promise.all([
      service.generate('refresh', payload, MINUTE),
      service.generate('refresh', payload, MINUTE),
    ]);

    expect(first).not.toBe(second);
  });

  it('rejects an expired token', async () => {
    const token = await service.generate('access', payload, 15 * MINUTE);

    // * pretend 16 minutes have passed
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now + 16 * MINUTE);

    await expect(service.verify('access', token)).resolves.toBe(undefined);
  });

  it('rejects a token with a changed payload', async () => {
    const token = await service.generate('access', payload, MINUTE);
    const [header, , signature] = token.split('.');
    const forgedPayload = Buffer.from(
      JSON.stringify({ ...payload, role: 'ADMIN' }),
    ).toString('base64url');

    await expect(
      service.verify('access', `${header}.${forgedPayload}.${signature}`),
    ).resolves.toBe(undefined);
  });

  it('fails on startup when the refresh secret is missing', () => {
    expect(() =>
      createService({ JWT_ACCESS_SECRET: SECRETS.JWT_ACCESS_SECRET }),
    ).toThrow('JWT_REFRESH_SECRET');
  });

  it('fails on startup when the access secret is missing', () => {
    expect(() =>
      createService({ JWT_REFRESH_SECRET: SECRETS.JWT_REFRESH_SECRET }),
    ).toThrow('JWT_ACCESS_SECRET');
  });

  it('fails on startup when both secrets are the same', () => {
    expect(() =>
      createService({ JWT_ACCESS_SECRET: 'same', JWT_REFRESH_SECRET: 'same' }),
    ).toThrow('must be different');
  });
});
