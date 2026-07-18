import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReviewPanelsService } from './review-panels.service';
import { CreatePanelDto, UpdatePanelDto } from './dto/panel.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('review-panels')
@Controller('projects/:projectId/panels')
@UseGuards(JwtAuthGuard)
export class ReviewPanelsController {
  constructor(private panelsService: ReviewPanelsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách hội đồng nghiệm thu' })
  findAll(@Param('projectId') projectId: string) {
    return this.panelsService.findAll(+projectId);
  }

  @Get(':panelId')
  @ApiOperation({ summary: 'Chi tiết hội đồng' })
  findOne(@Param('projectId') projectId: string, @Param('panelId') panelId: string) {
    return this.panelsService.findOne(+projectId, +panelId);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'Thành lập hội đồng nghiệm thu' })
  create(@Param('projectId') projectId: string, @Request() req, @Body() dto: CreatePanelDto) {
    return this.panelsService.create(+projectId, req.user.id, dto);
  }

  @Put(':panelId/result')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.REVIEW_PANEL)
  @ApiOperation({ summary: 'Cập nhật kết quả hội đồng' })
  updateResult(@Param('projectId') projectId: string, @Param('panelId') panelId: string, @Body() dto: UpdatePanelDto) {
    return this.panelsService.updateResult(+panelId, dto);
  }

  @Get('stats')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR)
  @ApiOperation({ summary: 'Thống kê hội đồng' })
  getStats() {
    return this.panelsService.getStatistics();
  }
}
