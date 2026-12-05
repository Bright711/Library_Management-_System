import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../database/prisma.service';
import { JwtStrategy } from './jwt.strategy';

jest.mock('@nestjs/config', () => ({
  ConfigService: class {
    constructor(private readonly values: Record<string, string>) {}

    get(key: string) {
      return this.values[key];
    }
  },
}));
jest.mock('@nestjs/passport', () => ({
  PassportStrategy: () =>
    class {
      constructor() {}
    },
}));
jest.mock('../database/prisma.service', () => ({
  PrismaService: class {},
}));

describe('JwtStrategy', () => {
  const findUnique = jest.fn();
  const prisma = {
    user: {
      findUnique,
    },
  } as unknown as PrismaService;
  const strategy = new JwtStrategy(
    new ConfigService({ JWT_SECRET: 'test-secret-that-is-long-enough-123' }),
    prisma,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects a token when its account no longer exists', async () => {
    findUnique.mockResolvedValue(null);

    await expect(strategy.validate({ sub: 'deleted-account' })).rejects.toThrow(
      'Unauthorized',
    );
  });

  it('uses the database role instead of a stale role in the token', async () => {
    findUnique.mockResolvedValue({
      id: 'existing-account',
      name: 'User',
      email: 'user@example.com',
      role: 'USER',
    });

    await expect(
      strategy.validate({ sub: 'existing-account', role: 'ADMIN' }),
    ).resolves.toMatchObject({ role: 'USER' });
  });
});
