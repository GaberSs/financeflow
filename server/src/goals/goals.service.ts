import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ContributeDto, CreateGoalDto, UpdateGoalDto } from './dto';

@Injectable()
export class GoalsService {
  constructor(private prisma: PrismaService) {}

  list(userId: string) { return this.prisma.goal.findMany({ where: { userId } }); }

  create(userId: string, dto: CreateGoalDto) {
    return this.prisma.goal.create({ data: { ...dto, deadline: new Date(dto.deadline), userId } });
  }

  private async get(userId: string, id: string) {
    const g = await this.prisma.goal.findUnique({ where: { id } });
    if (!g) throw new NotFoundException();
    if (g.userId !== userId) throw new ForbiddenException();
    return g;
  }

  async update(userId: string, id: string, dto: UpdateGoalDto) {
    await this.get(userId, id);
    return this.prisma.goal.update({ where: { id }, data: { ...dto, ...(dto.deadline ? { deadline: new Date(dto.deadline) } : {}) } });
  }
  async remove(userId: string, id: string) {
    await this.get(userId, id);
    await this.prisma.goal.delete({ where: { id } });
    return { ok: true };
  }
  async contribute(userId: string, id: string, dto: ContributeDto) {
    const g = await this.get(userId, id);
    const saved = Math.min(Number(g.target), Number(g.saved) + dto.amount);
    return this.prisma.goal.update({ where: { id }, data: { saved } });
  }
}
