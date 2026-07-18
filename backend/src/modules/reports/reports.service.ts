import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Dashboard statistics
   */
  async getDashboardStats() {
    const now = new Date();
    const thisYear = now.getFullYear();
    const lastYear = thisYear - 1;

    // Tổng hợp
    const totalProjects = await this.prisma.project.count();
    const activeProjects = await this.prisma.project.count({
      where: { status: 'IN_PROGRESS' },
    });
    const completedProjects = await this.prisma.project.count({
      where: { status: 'COMPLETED' },
    });
    const draftProjects = await this.prisma.project.count({
      where: { status: 'DRAFT' },
    });
    const pendingProjects = await this.prisma.project.count({
      where: { status: 'PENDING_REVIEW' },
    });

    // Kinh phí
    const budgetStats = await this.prisma.project.aggregate({
      _sum: {
        budgetPlanned: true,
        budgetApproved: true,
        budgetSpent: true,
      },
    });

    // Thống kê theo năm
    const projectsByYear = await this.prisma.project.groupBy({
      by: ['createdAt'],
      _count: { id: true },
      where: {
        createdAt: {
          gte: new Date(`${lastYear}-01-01`),
          lt: new Date(`${thisYear + 1}-01-01`),
        },
      },
    });

    // Thống kê theo lĩnh vực
    const projectsByField = await this.prisma.project.groupBy({
      by: ['field'],
      _count: { id: true },
      _sum: { budgetApproved: true, budgetSpent: true },
      where: { field: { not: null } },
    });

    // Thống kê theo loại
    const projectsByType = await this.prisma.project.groupBy({
      by: ['type'],
      _count: { id: true },
      _sum: { budgetApproved: true },
    });

    // Thống kê theo trạng thái
    const projectsByStatus = await this.prisma.project.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    // Top 5 đề tài tiêu biểu (hoàn thành sớm)
    const topProjects = await this.prisma.project.findMany({
      where: { status: 'COMPLETED' },
      orderBy: { completedAt: 'asc' },
      take: 5,
      include: {
        leader: { select: { id: true, fullName: true } },
        department: { select: { name: true } },
      },
    });

    // Báo cáo tiến độ sắp hết hạn
    const upcomingDeadlines = await this.prisma.project.findMany({
      where: {
        status: 'IN_PROGRESS',
        endDate: { gte: now, lte: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) },
      },
      select: {
        id: true,
        code: true,
        title: true,
        endDate: true,
        leader: { select: { fullName: true } },
      },
      orderBy: { endDate: 'asc' },
      take: 10,
    });

    return {
      overview: {
        totalProjects,
        activeProjects,
        completedProjects,
        draftProjects,
        pendingProjects,
      },
      budget: {
        planned: Number(budgetStats._sum.budgetPlanned || 0),
        approved: Number(budgetStats._sum.budgetApproved || 0),
        spent: Number(budgetStats._sum.budgetSpent || 0),
        remaining: Number(budgetStats._sum.budgetApproved || 0) -
                  Number(budgetStats._sum.budgetSpent || 0),
      },
      byYear: projectsByYear.map(p => ({
        year: p.createdAt.getFullYear(),
        count: p._count.id,
      })),
      byField: projectsByField.map(p => ({
        field: p.field,
        count: p._count.id,
        approved: Number(p._sum.budgetApproved || 0),
        spent: Number(p._sum.budgetSpent || 0),
      })),
      byType: projectsByType.map(p => ({
        type: p.type,
        count: p._count.id,
        approved: Number(p._sum.budgetApproved || 0),
      })),
      byStatus: projectsByStatus.map(p => ({
        status: p.status,
        count: p._count.id,
      })),
      topProjects: topProjects.map(p => ({
        id: p.id,
        code: p.code,
        title: p.title,
        leader: p.leader.fullName,
        department: p.department.name,
        completedAt: p.completedAt,
      })),
      upcomingDeadlines,
    };
  }

  /**
   * Monthly report
   */
  async getMonthlyReport(year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const projects = await this.prisma.project.findMany({
      where: {
        createdAt: { gte: startDate, lte: endDate },
      },
      include: {
        leader: { select: { fullName: true } },
        department: { select: { name: true } },
      },
    });

    const totalBudget = projects.reduce((sum, p) => sum + Number(p.budgetApproved || 0), 0);
    const newProjects = projects.filter(p => p.status === 'DRAFT' || p.status === 'PENDING_REVIEW').length;
    const approvedProjects = projects.filter(p => p.status === 'APPROVED' || p.status === 'ASSIGNED').length;

    return {
      period: `${month}/${year}`,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      totalProjects: projects.length,
      newProjects,
      approvedProjects,
      totalBudget,
      projects: projects.map(p => ({
        id: p.id,
        code: p.code,
        title: p.title,
        leader: p.leader.fullName,
        department: p.department.name,
        status: p.status,
        budgetApproved: Number(p.budgetApproved || 0),
        createdAt: p.createdAt,
      })),
    };
  }

  /**
   * Quarterly report
   */
  async getQuarterlyReport(year: number, quarter: number) {
    const startMonth = (quarter - 1) * 3 + 1;
    const endMonth = startMonth + 2;

    const monthlyReports = [];
    for (let m = startMonth; m <= endMonth; m++) {
      monthlyReports.push(await this.getMonthlyReport(year, m));
    }

    const totalProjects = monthlyReports.reduce((sum, r) => sum + r.totalProjects, 0);
    const totalBudget = monthlyReports.reduce((sum, r) => sum + r.totalBudget, 0);

    return {
      period: `Q${quarter}/${year}`,
      months: monthlyReports,
      summary: { totalProjects, totalBudget },
    };
  }

  /**
   * Annual report
   */
  async getAnnualReport(year: number) {
    const projects = await this.prisma.project.findMany({
      where: {
        createdAt: {
          gte: new Date(year, 0, 1),
          lt: new Date(year + 1, 0, 1),
        },
      },
      include: {
        leader: { select: { fullName: true } },
        department: { select: { name: true } },
        progressReports: true,
      },
    });

    const byStatus = projects.reduce((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {});

    const byField = projects.reduce((acc, p) => {
      const field = p.field || 'KHAC';
      acc[field] = (acc[field] || 0) + 1;
      return acc;
    }, {});

    const totalBudget = projects.reduce((sum, p) => sum + Number(p.budgetApproved || 0), 0);
    const totalSpent = projects.reduce((sum, p) => sum + Number(p.budgetSpent || 0), 0);
    const completionRate = projects.length > 0
      ? (projects.filter(p => p.status === 'COMPLETED').length / projects.length * 100).toFixed(1)
      : '0';

    return {
      year,
      totalProjects: projects.length,
      byStatus,
      byField,
      totalBudget,
      totalSpent,
      utilizationRate: totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : '0',
      completionRate,
      projects: projects.map(p => ({
        id: p.id,
        code: p.code,
        title: p.title,
        leader: p.leader.fullName,
        department: p.department.name,
        status: p.status,
        field: p.field,
        budgetApproved: Number(p.budgetApproved || 0),
        budgetSpent: Number(p.budgetSpent || 0),
        progressReports: p.progressReports.length,
        createdAt: p.createdAt,
      })),
    };
  }

  /**
   * Custom report with filters
   */
  async getCustomReport(filters: {
    startDate?: string;
    endDate?: string;
    status?: string;
    type?: string;
    field?: string;
    departmentId?: number;
  }) {
    const where: any = {};

    if (filters.startDate) where.startDate = { gte: new Date(filters.startDate) };
    if (filters.endDate) where.endDate = { lte: new Date(filters.endDate) };
    if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;
    if (filters.field) where.field = filters.field;
    if (filters.departmentId) where.departmentId = filters.departmentId;

    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: {
          leader: { select: { fullName: true } },
          department: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      this.prisma.project.count({ where }),
    ]);

    const totalBudget = projects.reduce((sum, p) => sum + Number(p.budgetApproved || 0), 0);
    const totalSpent = projects.reduce((sum, p) => sum + Number(p.budgetSpent || 0), 0);

    return {
      filters,
      total,
      totalBudget,
      totalSpent,
      utilizationRate: totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : '0',
      projects: projects.map(p => ({
        id: p.id,
        code: p.code,
        title: p.title,
        leader: p.leader.fullName,
        department: p.department.name,
        status: p.status,
        type: p.type,
        field: p.field,
        budgetApproved: Number(p.budgetApproved || 0),
        budgetSpent: Number(p.budgetSpent || 0),
        startDate: p.startDate,
        endDate: p.endDate,
      })),
    };
  }
}
