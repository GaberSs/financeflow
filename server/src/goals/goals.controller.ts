import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GoalsService } from './goals.service';
import { ContributeDto, CreateGoalDto, UpdateGoalDto } from './dto';

@ApiTags('goals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('goals')
export class GoalsController {
  constructor(private service: GoalsService) {}
  @Get() list(@CurrentUser() u: { id: string }) { return this.service.list(u.id); }
  @Post() create(@CurrentUser() u: { id: string }, @Body() dto: CreateGoalDto) { return this.service.create(u.id, dto); }
  @Patch(':id') update(@CurrentUser() u: { id: string }, @Param('id') id: string, @Body() dto: UpdateGoalDto) { return this.service.update(u.id, id, dto); }
  @Post(':id/contribute') contribute(@CurrentUser() u: { id: string }, @Param('id') id: string, @Body() dto: ContributeDto) { return this.service.contribute(u.id, id, dto); }
  @Delete(':id') remove(@CurrentUser() u: { id: string }, @Param('id') id: string) { return this.service.remove(u.id, id); }
}
