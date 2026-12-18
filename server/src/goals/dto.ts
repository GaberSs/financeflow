import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateGoalDto {
  @ApiProperty() @IsString() @MinLength(2) name: string;
  @ApiProperty() @Type(() => Number) @IsNumber() target: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() saved?: number;
  @ApiProperty() @IsString() deadline: string;
  @ApiPropertyOptional() @IsOptional() @IsString() color?: string;
}
export class UpdateGoalDto extends PartialType(CreateGoalDto) {}
export class ContributeDto {
  @ApiProperty() @Type(() => Number) @IsNumber() amount: number;
}
