import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { BorrowStatus } from '@prisma/client';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  // Create a borrow request
  async create(userId: number, createBorrowRequestDto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: createBorrowRequestDto.bookId },
    });

    if (!book) {
      throw new NotFoundException(
        `Book with ID ${createBorrowRequestDto.bookId} not found`,
      );
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    });
  }

  // Get all borrow requests
  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  // Get borrow requests belonging to one patron
  async findMyRequests(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: true,
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  // Update a borrow request's status
  async updateStatus(
    id: number,
    status: BorrowStatus,
    dueDate?: Date,
  ) {
    const borrowRequest = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!borrowRequest) {
      throw new NotFoundException(
        `Borrow request with ID ${id} not found`,
      );
    }

    const updateData: {
      status: BorrowStatus;
      dueDate?: Date;
      returnDate?: Date;
      fineAmount?: number;
    } = { status };

    if (dueDate) {
      updateData.dueDate = dueDate;
    }

    if (status === BorrowStatus.RETURNED) {
      const returnDate = new Date();

      updateData.returnDate = returnDate;

      updateData.fineAmount = borrowRequest.dueDate
        ? calculateFine(borrowRequest.dueDate, returnDate)
        : 0;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: updateData,
    });
  }
}