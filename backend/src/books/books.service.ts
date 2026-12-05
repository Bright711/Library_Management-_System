import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../database/prisma.service';
import { BorrowRequestStatus } from '../borrow-requests/borrow-request-status';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

type BookRecord = Prisma.BookGetPayload<Record<string, never>>;

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const books = await this.prisma.book.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return Promise.all(books.map((book) => this.toResponse(book)));
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) throw new NotFoundException('Book not found.');
    return this.toResponse(book, true);
  }

  async create(input: CreateBookDto) {
    const book = await this.prisma.book.create({
      data: {
        title: input.title.trim(),
        author: input.author.trim(),
        category: input.category?.trim() || 'General',
        description: input.description?.trim() || null,
        coverUrl: input.coverUrl?.trim() || null,
        copies: input.copies ?? 1,
      },
    });
    return this.toResponse(book);
  }

  async update(id: string, input: UpdateBookDto) {
    const book = await this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT "id" FROM "books" WHERE "id" = ${id}::uuid FOR UPDATE
      `;
      const existing = await transaction.book.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException('Book not found.');

      if (input.copies !== undefined) {
        const approvedCount = await transaction.borrowRequest.count({
          where: { bookId: id, status: BorrowRequestStatus.APPROVED },
        });
        if (input.copies < approvedCount) {
          throw new ConflictException(
            'Copies cannot be lower than the number of approved borrow requests.',
          );
        }
      }

      const data: Prisma.BookUpdateInput = {};
      if (input.title !== undefined) data.title = input.title.trim();
      if (input.author !== undefined) data.author = input.author.trim();
      if (input.category !== undefined)
        data.category = input.category.trim() || 'General';
      if (input.description !== undefined)
        data.description = input.description.trim() || null;
      if (input.coverUrl !== undefined)
        data.coverUrl = input.coverUrl.trim() || null;
      if (input.copies !== undefined) data.copies = input.copies;

      return transaction.book.update({ where: { id }, data });
    });
    return this.toResponse(book);
  }

  async remove(id: string) {
    const result = await this.prisma.book.deleteMany({ where: { id } });
    if (result.count === 0) throw new NotFoundException('Book not found.');
    return { message: 'Book deleted.' };
  }

  private async toResponse(book: BookRecord, includeReviews = false) {
    const approvedCount = await this.prisma.borrowRequest.count({
      where: {
        bookId: book.id,
        status: BorrowRequestStatus.APPROVED,
      },
    });
    const reviews = includeReviews
      ? await this.prisma.review.findMany({
          where: { bookId: book.id },
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
        })
      : [];

    return {
      ...book,
      availableCopies: Math.max(0, book.copies - approvedCount),
      reviews: reviews.map((review) => ({
        id: review.id,
        user: review.user.name,
        rating: review.rating,
        comment: review.comment,
      })),
    };
  }
}
