import { ConflictException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../database/prisma.service';
import { BorrowRequestStatus } from './borrow-request-status';
import { BorrowRequestsService } from './borrow-requests.service';

jest.mock('../database/prisma.service', () => ({
  PrismaService: class {},
}));

describe('BorrowRequestsService', () => {
  it('checks current copy count after locking the book before approval', async () => {
    const bookId = 'c3b39f64-e488-4b54-9dbb-30132476b0ac';
    const transaction = {
      $queryRaw: jest.fn().mockResolvedValue([]),
      book: {
        findUnique: jest.fn().mockResolvedValue({ copies: 1 }),
      },
      borrowRequest: {
        findUnique: jest.fn().mockResolvedValue({
          id: '32dd493d-84c6-4375-af6e-c961ef407e32',
          bookId,
          status: BorrowRequestStatus.PENDING,
          book: { id: bookId, title: 'Book', copies: 2 },
          user: { name: 'Reader' },
        }),
        count: jest.fn().mockResolvedValue(1),
        updateMany: jest.fn(),
      },
    } as unknown as Prisma.TransactionClient;
    const prisma = {
      $transaction: jest.fn(
        (work: (tx: Prisma.TransactionClient) => Promise<unknown>) =>
          work(transaction),
      ),
    } as unknown as PrismaService;
    const service = new BorrowRequestsService(prisma);

    await expect(
      service.update('32dd493d-84c6-4375-af6e-c961ef407e32', {
        status: BorrowRequestStatus.APPROVED,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
