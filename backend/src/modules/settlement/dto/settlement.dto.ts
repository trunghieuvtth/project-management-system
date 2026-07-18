import { IsNotEmpty, IsOptional, IsNumber, IsString, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BudgetItemDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  id: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  spentAmount: number;
}

export class CreateSettlementDto {
  @ApiProperty({ description: 'Danh sách hạng mục kinh phí' })
  @IsNotEmpty()
  @IsArray()
  budgetItems: BudgetItemDto[];

  @ApiProperty({ description: 'Tổng kinh phí đã chi' })
  @IsNotEmpty()
  @IsNumber()
  totalSpent: number;

  @ApiPropertyOptional({ description: 'Lý do chênh lệch' })
  @IsOptional()
  @IsString()
  reason?: string;
}
