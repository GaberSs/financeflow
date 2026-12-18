import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsEnum, IsNumber, IsOptional, IsPositive, IsString, MinLength } from 'class-validator';

export enum TxKindDto { income = 'income', expense = 'expense', transfer_in = 'transfer_in', transfer_out = 'transfer_out' }

export class CreateTransactionDto {
  @ApiProperty() @IsString() @MinLength(2) description: string;
  @ApiProperty() @Type(() => Number) @IsNumber() @IsPositive() amount: number;
  @ApiProperty({ enum: TxKindDto }) @IsEnum(TxKindDto) kind: TxKindDto;
  @ApiProperty() @IsDateString() date: string;
  @ApiProperty() @IsString() accountId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() categoryId?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() recurring?: boolean;
}

export class UpdateTransactionDto extends PartialType(CreateTransactionDto) {}

export class QueryTransactionsDto {
  @ApiPropertyOptional() @IsOptional() @IsString() month?: string;
  @ApiPropertyOptional({ enum: ['all', 'income', 'expense'] }) @IsOptional() @IsString() type?: 'all' | 'income' | 'expense';
  @ApiPropertyOptional() @IsOptional() @IsString() categoryId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() accountId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() search?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() page?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() pageSize?: number;
}
