import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BudgetService } from './budget.service';
import { CreateDisbursementDto } from './dto/disbursement.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('budget')
@Controller('projects/:projectId/budget')
@UseGuards(JwtAuthGuard)
export class BudgetController {
  constructor(private budgetService: BudgetService) {}

  @Get()
  @ApiOperation({ summary: 'Chi tiết kinh phí đề tài' })
  getProjectBudget(@Param('projectId') projectId: string) {
    return this.budgetService.getProjectBudget(+projectId);
  }

  @Get('stats')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.FINANCE)
  @ApiOperation({ summary: 'Thống kê kinh phí toàn hệ thống' })
  getStatistics() {
    return this.budgetService.getStatistics();
  }

  @Post('disbursements')
  @Roles(UserRole.PROJECT_LEADER, UserRole.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'Tạo yêu cầu giải ngân' })
  createDisbursement(@Param('projectId') projectId: string, @Body() dto: CreateDisbursementDto) {
    return this.budgetService.createDisbursement(+projectId, dto);
  }

  @Post('disbursements/:id/approve')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.FINANCE)
  @ApiOperation({ summary: 'Phê duyệt giải ngân' })
  approveDisbursement(@Param('id') id: string, @Request() req) {
    return this.budgetService.approveDisbursement(+id, req.user.id);
  }
}
