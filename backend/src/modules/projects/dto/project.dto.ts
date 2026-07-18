import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  IsDate,
  Min,
} from 'class-validator';
import { ProjectType, FieldOfStudy } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty({ example: 'Nghiên cứu ứng dụng công nghệ sinh học' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'Mô tả tóm tắt đề tài' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ example: 'Mô tả chi tiết' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'LOCAL', enum: ProjectType })
  @IsOptional()
  @IsEnum(ProjectType)
  type?: ProjectType;

  @ApiPropertyOptional({ example: 'NONG NGHIEP', enum: FieldOfStudy })
  @IsOptional()
  @IsEnum(FieldOfStudy)
  field?: FieldOfStudy;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  leaderId: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  departmentId?: number;

  @ApiProperty({ example: 250000000 })
  @IsNumber()
  @Min(0)
  budgetPlanned: number;

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional({ example: 'Đối tượng: nông dân' })
  @IsOptional()
  @IsString()
  targetAudience?: string;

  @ApiPropertyOptional({ example: '2 giống mới, 3 bài báo' })
  @IsOptional()
  @IsString()
  expectedOutcome?: string;

  @ApiPropertyOptional({ example: 'Phổ biến cho 500 hộ' })
  @IsOptional()
  @IsString()
  applicationPlan?: string;
}

export class UpdateProjectDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: ProjectType })
  @IsOptional()
  @IsEnum(ProjectType)
  type?: ProjectType;

  @ApiPropertyOptional({ enum: FieldOfStudy })
  @IsOptional()
  @IsEnum(FieldOfStudy)
  field?: FieldOfStudy;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  leaderId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  departmentId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  budgetPlanned?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  targetAudience?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  expectedOutcome?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  applicationPlan?: string;
}
