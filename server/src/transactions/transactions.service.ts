import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto, QueryTransactionsDto, UpdateTransactionDto } from './dto';

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string, q: QueryTransactionsDto) {
    const where: Prisma.TransactionWhereInput = { userId };
    if (q.type && q.type !== 'all') where.kind = q.type as any;
    if (q.categoryId) where.categoryId = q.categoryId;
    if (q.accountId) where.accountId = q.accountId;
    if (q.search) where.description = { contains: q.search, mode: 'insensitive' };
    if (q.month) {
      const [y, m] = q.month.split('-').map(Number);
      where.date = { gte: new Date(y, m - 1, 1), lt: new Date(y, m, 1) };
    }
    const page = q.page ?? 1;
    const pageSize = q.pageSize ?? 10;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.transaction.findMany({ where, orderBy: { date: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.transaction.count({ where }),
    ]);
    return { items, total };
  }

  create(userId: string, dto: CreateTransactionDto) {
    return this.prisma.transaction.create({
      data: { ...dto, amount: dto.amount, date: new Date(dto.date), userId },
    });
  }

  private async ensureOwner(userId: string, id: string) {
    const tx = await this.prisma.transaction.findUnique({ where: { id } });
    if (!tx) throw new NotFoundException();
    if (tx.userId !== userId) throw new ForbiddenException();
    return tx;
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    await this.ensureOwner(userId, id);
    return this.prisma.transaction.update({
      where: { id },
      data: { ...dto, ...(dto.date ? { date: new Date(dto.date) } : {}) },
    });
  }

  async remove(userId: string, id: string) {
    await this.ensureOwner(userId, id);
    await this.prisma.transaction.delete({ where: { id } });
    return { ok: true };
  }
}
