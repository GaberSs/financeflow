import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

export enum AccountTypeDto { checking = 'checking', savings = 'savings', wallet = 'wallet', credit = 'credit' }

export class CreateAccountDto {
  @ApiProperty() @IsString() @MinLength(2) name: string;
  @ApiProperty({ enum: AccountTypeDto }) @IsEnum(AccountTypeDto) type: AccountTypeDto;
  @ApiProperty() @Type(() => Number) @IsNumber() initialBalance: number;
  @ApiPropertyOptional() @IsOptional() @IsString() color?: string;
}
export class UpdateAccountDto extends PartialType(CreateAccountDto) {}
export class TransferDto {
  @ApiProperty() @IsString() fromId: string;
  @ApiProperty() @IsString() toId: string;
  @ApiProperty() @Type(() => Number) @IsNumber() amount: number;
  @ApiProperty() @IsString() date: string;
}
