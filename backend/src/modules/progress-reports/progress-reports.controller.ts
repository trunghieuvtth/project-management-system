import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProgressReportsService } from './progress-reports.service';
import { CreateReportDto, UpdateReportDto, ReviewDto } from './dto/report.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('progress-reports')
@Controller('projects/:projectId/reports')
@UseGuards(JwtAuthGuard)
export class ProgressReportsController {
  constructor(private reportsService: ProgressReportsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách báo cáo tiến độ' })
  findAll(@Param('projectId') projectId: string) {
    return this.reportsService.findAll(+projectId);
  }

  @Get(':reportId')
  @ApiOperation({ summary: 'Chi tiết báo cáo' })
  findOne(@Param('projectId') projectId: string, @Param('reportId') reportId: string) {
    return this.reportsService.findOne(+projectId, +reportId);
  }

  @Post()
  @Roles(UserRole.PROJECT_LEADER)
  @ApiOperation({ summary: 'Nộp báo cáo tiến độ' })
  create(@Param('projectId') projectId: string, @Request() req, @Body() dto: CreateReportDto) {
    return this.reportsService.create(+projectId, req.user.id, dto);
  }

  @Put(':reportId')
  @Roles(UserRole.PROJECT_LEADER)
  @ApiOperation({ summary: 'Cập nhật báo cáo' })
  update(@Param('projectId') projectId: string, @Param('reportId') reportId: string, @Body() dto: UpdateReportDto) {
    return this.reportsService.update(+reportId, dto);
  }

  @Put(':reportId/review')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'Xem xét báo cáo' })
  review(@Param('projectId') projectId: string, @Param('reportId') reportId: string, @Request() req, @Body() dto: ReviewDto) {
    return this.reportsService.review(+reportId, req.user.id, dto.approved, dto.comment);
  }
}
