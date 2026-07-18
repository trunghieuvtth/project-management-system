import { IsNotEmpty, IsOptional, IsDateString, IsString, IsNumber, IsEnum } from 'class-validator';
import { PanelResult } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePanelDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  panelNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  chairUserId?: number;

  @ApiProperty({ description: 'Tên chủ tịch hội đồng' })
  @IsNotEmpty()
  @IsString()
  chairName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  chairTitle?: string;

  @ApiPropertyOptional({ description: 'JSON string of members array' })
  @IsOptional()
  @IsString()
  membersString?: string;

  @ApiProperty({ description: 'Ngày họp hội đồng' })
  @IsNotEmpty()
  @IsDateString()
  meetingDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  meetingLocation?: string;
}

export class UpdatePanelDto {
  @ApiProperty({ enum: PanelResult })
  @IsNotEmpty()
  @IsEnum(PanelResult)
  result: PanelResult;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  scoreOverall?: number;

  @ApiPropertyOptional({ description: 'JSON of score items' })
  @IsOptional()
  @IsString()
  scoreItems?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  conclusion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  revisionDeadline?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  minutesPath?: string;
}
