import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  // Get available library spaces
  async findAllSpaces() {
    return this.prisma.space.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }

  // Create a space booking
  async create(userId: number, createBookingDto: CreateBookingDto) {
    const { spaceId, date, startTime, endTime } = createBookingDto;

    const space = await this.prisma.space.findUnique({
      where: { id: spaceId },
    });

    if (!space) {
      throw new NotFoundException(
        `Space with ID ${spaceId} not found`,
      );
    }

    const bookingDate = new Date(date);
    const bookingStart = new Date(startTime);
    const bookingEnd = new Date(endTime);

    if (
      isNaN(bookingDate.getTime()) ||
      isNaN(bookingStart.getTime()) ||
      isNaN(bookingEnd.getTime())
    ) {
      throw new BadRequestException('Invalid booking date or time');
    }

    if (bookingEnd <= bookingStart) {
      throw new BadRequestException(
        'End time must be later than start time',
      );
    }

    // Check for overlapping pending or confirmed bookings
    const conflictingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId,
        date: bookingDate,
        status: {
          in: [
            BookingStatus.PENDING,
            BookingStatus.CONFIRMED,
          ],
        },
        startTime: {
          lt: bookingEnd,
        },
        endTime: {
          gt: bookingStart,
        },
      },
    });

    if (conflictingBooking) {
      throw new ConflictException(
        'This space is already booked for the selected time',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId,
        date: bookingDate,
        startTime: bookingStart,
        endTime: bookingEnd,
      },
    });
  }

  // Get all bookings
  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  // Get bookings belonging to one patron
  async findMyBookings(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        space: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }
}