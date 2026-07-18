import { IsNotEmpty, IsOptional, IsNumber, IsDateString, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDisbursementDto {
  @ApiProperty({ description: 'ID budget plan' })
  @IsNotEmpty()
  @IsNumber()
  budgetPlanId: number;

  @ApiProperty({ description: 'Số tiền giải ngân' })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  referenceDocument?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  disbursementDate?: string;
}
