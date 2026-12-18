import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTransactionDto, QueryTransactionsDto, UpdateTransactionDto } from './dto';
import { TransactionsService } from './transactions.service';

@ApiTags('transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private service: TransactionsService) {}

  @Get() list(@CurrentUser() u: { id: string }, @Query() q: QueryTransactionsDto) { return this.service.list(u.id, q); }
  @Post() create(@CurrentUser() u: { id: string }, @Body() dto: CreateTransactionDto) { return this.service.create(u.id, dto); }
  @Patch(':id') update(@CurrentUser() u: { id: string }, @Param('id') id: string, @Body() dto: UpdateTransactionDto) { return this.service.update(u.id, id, dto); }
  @Delete(':id') remove(@CurrentUser() u: { id: string }, @Param('id') id: string) { return this.service.remove(u.id, id); }
}
