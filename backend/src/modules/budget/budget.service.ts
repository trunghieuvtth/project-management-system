import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateDisbursementDto } from './dto/create-disbursement.dto';

@Injectable()
export class BudgetService {
  constructor(private prisma: PrismaService) {}

  async getProjectBudget(projectId: number) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Đề tài không tìm thấy');

    const budgetPlans = await this.prisma.budgetPlan.findMany({
      where: { projectId },
      include: {
        disbursements: { orderBy: { disbursementDate: 'desc' } },
      },
    });

    const disbursements = await this.prisma.disbursement.findMany({
      where: { projectId },
      include: {
        approvedBy: { select: { id: true, fullName: true } },
        paidBy: { select: { id: true, fullName: true } },
      },
      orderBy: { disbursementDate: 'desc' },
    });

    const totalPlanned = budgetPlans.reduce((sum, bp) => sum + Number(bp.plannedAmount || 0), 0);
    const totalApproved = budgetPlans.reduce((sum, bp) => sum + Number(bp.approvedAmount || 0), 0);
    const totalSpent = budgetPlans.reduce((sum, bp) => sum + Number(bp.spentAmount || 0), 0);
    const totalDisbursed = disbursements.reduce((sum, d) => sum + Number(d.amount || 0), 0);

    return {
      project: {
        id: project.id,
        code: project.code,
        title: project.title,
        budgetPlanned: Number(project.budgetPlanned),
        budgetApproved: Number(project.budgetApproved),
        budgetSpent: Number(project.budgetSpent),
      },
      budgetPlans,
      disbursements,
      summary: { totalPlanned, totalApproved, totalSpent, totalDisbursed, remaining: totalApproved - totalSpent },
    };
  }

  async createDisbursement(projectId: number, dto: CreateDisbursementDto) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Đề tài không tìm thấy');

    if (project.status !== 'IN_PROGRESS' && project.status !== 'ASSIGNED') {
      throw new BadRequestException('Chỉ có thể giải ngân khi đề tài đang thực hiện hoặc đã giao nhiệm vụ');
    }

    // Check if already have 2 disbursements
    const existingDisbursements = await this.prisma.disbursement.count({ where: { projectId } });
    if (existingDisbursements >= 3) {
      throw new BadRequestException('Đã đạt giới hạn 3 lần giải ngân');
    }

    return this.prisma.disbursement.create({
      data: {
        projectId,
        budgetPlanId: dto.budgetPlanId,
        amount: dto.amount,
        reason: dto.reason,
        referenceDocument: dto.referenceDocument,
        disbursementDate: dto.disbursementDate,
        status: 'PENDING',
      },
      include: {
        project: { select: { code: true, title: true } },
      },
    });
  }

  async approveDisbursement(disbursementId: number, approverId: number) {
    const disbursement = await this.prisma.disbursement.findUnique({
      where: { id: disbursementId },
    });
    if (!disbursement) throw new NotFoundException('Yêu cầu giải ngân không tìm thấy');
    if (disbursement.status === 'APPROVED') {
      throw new BadRequestException('Đã được phê duyệt trước đó');
    }

    return this.prisma.disbursement.update({
      where: { id: disbursementId },
      data: {
        status: 'APPROVED',
        approvedById: approverId,
      },
    });
  }

  async getStatistics() {
    const totalApproved = await this.prisma.project.aggregate({
      _sum: { budgetApproved: true },
    });
    const totalSpent = await this.prisma.project.aggregate({
      _sum: { budgetSpent: true },
    });
    const totalDisbursed = await this.prisma.disbursement.aggregate({
      _sum: { amount: true },
    });

    return {
      totalApproved: Number(totalApproved._sum.budgetApproved || 0),
      totalSpent: Number(totalSpent._sum.budgetSpent || 0),
      totalDisbursed: Number(totalDisbursed._sum.amount || 0),
      pendingCount: await this.prisma.disbursement.count({ where: { status: 'PENDING' } }),
      approvedCount: await this.prisma.disbursement.count({ where: { status: 'APPROVED' } }),
    };
  }
}
