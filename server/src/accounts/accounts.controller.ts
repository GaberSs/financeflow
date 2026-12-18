import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AccountsService } from './accounts.service';
import { CreateAccountDto, TransferDto, UpdateAccountDto } from './dto';

@ApiTags('accounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('accounts')
export class AccountsController {
  constructor(private service: AccountsService) {}
  @Get() list(@CurrentUser() u: { id: string }) { return this.service.list(u.id); }
  @Post() create(@CurrentUser() u: { id: string }, @Body() dto: CreateAccountDto) { return this.service.create(u.id, dto); }
  @Post('transfer') transfer(@CurrentUser() u: { id: string }, @Body() dto: TransferDto) { return this.service.transfer(u.id, dto); }
  @Patch(':id') update(@CurrentUser() u: { id: string }, @Param('id') id: string, @Body() dto: UpdateAccountDto) { return this.service.update(u.id, id, dto); }
  @Delete(':id') remove(@CurrentUser() u: { id: string }, @Param('id') id: string) { return this.service.remove(u.id, id); }
}
