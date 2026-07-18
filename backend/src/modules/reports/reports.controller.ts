import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('dashboard')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.DEPUTY_DIRECTOR, UserRole.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'Lấy số liệu dashboard' })
  @ApiResponse({ status: 200, description: 'Dashboard stats' })
  getDashboard() {
    return this.reportsService.getDashboardStats();
  }

  @Get('monthly')
  @ApiOperation({ summary: 'Báo cáo tháng' })
  @ApiResponse({ status: 200, description: 'Monthly report' })
  getMonthly(@Query('year') year: string, @Query('month') month: string) {
    return this.reportsService.getMonthlyReport(parseInt(year), parseInt(month));
  }

  @Get('quarterly')
  @ApiOperation({ summary: 'Báo cáo quý' })
  @ApiResponse({ status: 200, description: 'Quarterly report' })
  getQuarterly(@Query('year') year: string, @Query('quarter') quarter: string) {
    return this.reportsService.getQuarterlyReport(parseInt(year), parseInt(quarter));
  }

  @Get('yearly')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR)
  @ApiOperation({ summary: 'Báo cáo năm' })
  @ApiResponse({ status: 200, description: 'Annual report' })
  getYearly(@Query('year') year: string) {
    return this.reportsService.getAnnualReport(parseInt(year));
  }

  @Get('custom')
  @ApiOperation({ summary: 'Báo cáo tùy chỉnh' })
  @ApiResponse({ status: 200, description: 'Custom report' })
  getCustom(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('field') field?: string,
    @Query('departmentId') departmentId?: number,
  ) {
    return this.reportsService.getCustomReport({ startDate, endDate, status, type, field, departmentId });
  }
}
