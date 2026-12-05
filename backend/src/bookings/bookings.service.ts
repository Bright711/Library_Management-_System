import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../database/prisma.service';
import { AuthenticatedUser, UserRole } from '../users/user-role';
import { CreateBookingDto } from './dto/create-booking.dto';

type BookingWithUser = Prisma.BookingGetPayload<{
  include: { user: { select: { name: true } } };
}>;

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: AuthenticatedUser, input: CreateBookingDto) {
    const today = new Date().toISOString().slice(0, 10);
    if (input.date < today) {
      throw new ConflictException('A booking date cannot be in the past.');
    }

    const date = new Date(`${input.date}T00:00:00.000Z`);
    const existing = await this.prisma.booking.findFirst({
      where: { space: input.space, date, timeSlot: input.timeSlot },
    });
    if (existing) {
      throw new ConflictException(
        'This space is already booked for the selected date and time.',
      );
    }

    try {
      const booking = await this.prisma.booking.create({
        data: {
          userId: user.id,
          space: input.space,
          date,
          timeSlot: input.timeSlot,
        },
        include: { user: { select: { name: true } } },
      });
      return this.toResponse(booking);
    } catch (error) {
      if (isPrismaUniqueViolation(error)) {
        throw new ConflictException(
          'This space is already booked for the selected date and time.',
        );
      }
      throw error;
    }
  }

  async findAll() {
    const bookings = await this.prisma.booking.findMany({
      include: { user: { select: { name: true } } },
      orderBy: [{ date: 'asc' }, { timeSlot: 'asc' }],
    });
    return bookings.map((booking) => this.toResponse(booking));
  }

  async remove(id: string, requester: AuthenticatedUser) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { user: { select: { id: true } } },
    });
    if (!booking) throw new NotFoundException('Booking not found.');
    if (requester.role !== UserRole.ADMIN && booking.user.id !== requester.id) {
      throw new ForbiddenException();
    }
    await this.prisma.booking.delete({ where: { id } });
    return { message: 'Booking cancelled.' };
  }

  private toResponse(booking: BookingWithUser) {
    return {
      id: booking.id,
      user: booking.user.name,
      space: booking.space,
      date: booking.date.toISOString().slice(0, 10),
      time: booking.timeSlot,
      timeSlot: booking.timeSlot,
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
