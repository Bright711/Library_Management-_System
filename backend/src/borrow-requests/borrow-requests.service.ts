import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../database/prisma.service';
import { UserRole, AuthenticatedUser } from '../users/user-role';
import { BorrowRequestStatus } from './borrow-request-status';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

type BorrowRequestWithRelations = Prisma.BorrowRequestGetPayload<{
  include: { user: { select: { name: true } }; book: true };
}>;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: AuthenticatedUser, input: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: input.bookId },
    });
    if (!book) throw new NotFoundException('Book not found.');

    const existing = await this.prisma.borrowRequest.findFirst({
      where: {
        userId: user.id,
        bookId: book.id,
        status: {
          in: [BorrowRequestStatus.PENDING, BorrowRequestStatus.APPROVED],
        },
      },
    });
    if (existing) {
      throw new ConflictException(
        'You already have an active request for this book.',
      );
    }

    const approvedCount = await this.prisma.borrowRequest.count({
      where: { bookId: book.id, status: BorrowRequestStatus.APPROVED },
    });
    if (approvedCount >= book.copies) {
      throw new ConflictException('This book is not currently available.');
    }

    try {
      const request = await this.prisma.borrowRequest.create({
        data: { userId: user.id, bookId: book.id },
        include: { user: { select: { name: true } }, book: true },
      });
      return this.toResponse(request);
    } catch (error) {
      if (isPrismaUniqueViolation(error)) {
        throw new ConflictException(
          'You already have an active request for this book.',
        );
      }
      throw error;
    }
  }

  async findFor(user: AuthenticatedUser) {
    const requests = await this.prisma.borrowRequest.findMany({
      where: user.role === UserRole.ADMIN ? {} : { userId: user.id },
      include: { user: { select: { name: true } }, book: true },
      orderBy: { createdAt: 'desc' },
    });
    return requests.map((request) => this.toResponse(request));
  }

  async update(id: string, input: UpdateBorrowRequestDto) {
    if (input.status === BorrowRequestStatus.PENDING) {
      throw new ConflictException('A request cannot be moved back to pending.');
    }

    return this.prisma.$transaction(async (transaction) => {
      const request = await transaction.borrowRequest.findUnique({
        where: { id },
        include: { user: { select: { name: true } }, book: true },
      });
      if (!request) throw new NotFoundException('Borrow request not found.');
      const pendingStatus: string = BorrowRequestStatus.PENDING;
      if (request.status !== pendingStatus) {
        throw new ConflictException('This request has already been processed.');
      }

      if (input.status === BorrowRequestStatus.APPROVED) {
        await transaction.$queryRaw`
          SELECT "id" FROM "books" WHERE "id" = ${request.bookId}::uuid FOR UPDATE
        `;
        const book = await transaction.book.findUnique({
          where: { id: request.bookId },
          select: { copies: true },
        });
        if (!book) throw new NotFoundException('Book not found.');
        const approvedCount = await transaction.borrowRequest.count({
          where: {
            bookId: request.bookId,
            status: BorrowRequestStatus.APPROVED,
          },
        });
        if (approvedCount >= book.copies) {
          throw new ConflictException('No copies are currently available.');
        }
      }

      const result = await transaction.borrowRequest.updateMany({
        where: { id, status: BorrowRequestStatus.PENDING },
        data: { status: input.status },
      });
      if (result.count !== 1) {
        throw new ConflictException('This request has already been processed.');
      }

      const updated = await transaction.borrowRequest.findUnique({
        where: { id },
        include: { user: { select: { name: true } }, book: true },
      });
      if (!updated) throw new NotFoundException('Borrow request not found.');
      return this.toResponse(updated);
    });
  }

  private toResponse(request: BorrowRequestWithRelations) {
    return {
      id: request.id,
      user: request.user.name,
      book: request.book.title,
      bookId: request.book.id,
      date: request.createdAt.toISOString().slice(0, 10),
      status: request.status,
    };
  }
}

function isPrismaUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'P2002'
  );
}
