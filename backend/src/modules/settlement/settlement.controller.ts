import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SettlementService } from './settlement.service';
import { CreateSettlementDto } from './dto/settlement.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('settlement')
@Controller('projects/:projectId/settlement')
@UseGuards(JwtAuthGuard)
export class SettlementController {
  constructor(private settlementService: SettlementService) {}

  @Get()
  @ApiOperation({ summary: 'Thông tin quyết toán đề tài' })
  getProjectSettlement(@Param('projectId') projectId: string) {
    return this.settlementService.getProjectSettlement(+projectId);
  }

  @Post()
  @Roles(UserRole.PROJECT_LEADER, UserRole.FINANCE)
  @ApiOperation({ summary: 'Tạo yêu cầu quyết toán' })
  createSettlement(@Param('projectId') projectId: string, @Request() req, @Body() dto: CreateSettlementDto) {
    return this.settlementService.createSettlement(+projectId, req.user.id, dto);
  }

  @Get('stats')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.FINANCE)
  @ApiOperation({ summary: 'Thống kê quyết toán' })
  getStats() {
    return this.settlementService.getStatistics();
  }
}
