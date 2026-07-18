import { IsEnum, IsNotEmpty, IsOptional, IsNumber, IsString, Min, Max } from 'class-validator';
import { ReportPeriod } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReportDto {
  @ApiProperty({ enum: ReportPeriod })
  @IsNotEmpty()
  @IsEnum(ReportPeriod)
  period: ReportPeriod;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  progressPercent?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  difficulties?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nextPlan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  achievements?: string;
}

export class UpdateReportDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  progressPercent?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  difficulties?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nextPlan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  achievements?: string;
}

export class ReviewDto {
  @ApiProperty({ description: 'Duyệt (true) hoặc từ chối (false)' })
  @IsNotEmpty()
  approved: boolean;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  comment: string;
}
