import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAccountDto, TransferDto, UpdateAccountDto } from './dto';

@Injectable()
export class AccountsService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string) {
    const accounts = await this.prisma.account.findMany({ where: { userId } });
    return Promise.all(accounts.map(async (a) => ({ ...a, balance: await this.balance(a.id, Number(a.initialBalance)) })));
  }

  private async balance(accountId: string, initial: number) {
    const txs = await this.prisma.transaction.findMany({ where: { accountId } });
    return txs.reduce((s, t) => s + (t.kind === 'income' || t.kind === 'transfer_in' ? Number(t.amount) : -Number(t.amount)), initial);
  }

  create(userId: string, dto: CreateAccountDto) {
    return this.prisma.account.create({ data: { ...dto, userId } });
  }

  private async ensureOwner(userId: string, id: string) {
    const acc = await this.prisma.account.findUnique({ where: { id } });
    if (!acc) throw new NotFoundException();
    if (acc.userId !== userId) throw new ForbiddenException();
  }

  async update(userId: string, id: string, dto: UpdateAccountDto) {
    await this.ensureOwner(userId, id);
    return this.prisma.account.update({ where: { id }, data: dto });
  }
  async remove(userId: string, id: string) {
    await this.ensureOwner(userId, id);
    await this.prisma.account.delete({ where: { id } });
    return { ok: true };
  }
  async transfer(userId: string, dto: TransferDto) {
    await this.ensureOwner(userId, dto.fromId);
    await this.ensureOwner(userId, dto.toId);
    const date = new Date(dto.date);
    await this.prisma.transaction.createMany({
      data: [
        { description: 'Transferência enviada', amount: dto.amount, kind: 'transfer_out', date, userId, accountId: dto.fromId },
        { description: 'Transferência recebida', amount: dto.amount, kind: 'transfer_in', date, userId, accountId: dto.toId },
      ],
    });
    return { ok: true };
  }
}
