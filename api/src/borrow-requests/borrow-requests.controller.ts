import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '@prisma/client';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller()
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  @Post('borrow-requests')
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createBorrowRequestDto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(
      req.user.userId,
      createBorrowRequestDto,
    );
  }

  @Get('borrow-requests/my-requests')
  findMyRequests(@Req() req: AuthenticatedRequest) {
    return this.borrowRequestsService.findMyRequests(req.user.userId);
  }

  @Get('admin/borrow-requests')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Patch('borrow-requests/:id')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBorrowRequestDto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(
      id,
      updateBorrowRequestDto.status,
      updateBorrowRequestDto.dueDate
        ? new Date(updateBorrowRequestDto.dueDate)
        : undefined,
    );
  }
}