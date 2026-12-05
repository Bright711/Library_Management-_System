import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuthenticatedUser } from '../users/user-role';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    bookId: string,
    user: AuthenticatedUser,
    input: CreateReviewDto,
  ) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new NotFoundException('Book not found.');

    try {
      const review = await this.prisma.review.create({
        data: {
          userId: user.id,
          bookId,
          rating: input.rating,
          comment: input.comment.trim(),
        },
      });
      return {
        id: review.id,
        user: user.name,
        rating: review.rating,
        comment: review.comment,
      };
    } catch (error) {
      if (isPrismaUniqueViolation(error)) {
        throw new ConflictException('You have already reviewed this book.');
      }
      throw error;
    }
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
