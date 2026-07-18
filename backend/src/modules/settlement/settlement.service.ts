import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateSettlementDto } from './dto/create-settlement.dto';

@Injectable()
export class SettlementService {
  constructor(private prisma: PrismaService) {}

  async getProjectSettlement(projectId: number) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Đề tài không tìm thấy');

    const budgetPlans = await this.prisma.budgetPlan.findMany({
      where: { projectId },
    });

    const totalPlanned = budgetPlans.reduce((sum, bp) => sum + Number(bp.plannedAmount || 0), 0);
    const totalApproved = budgetPlans.reduce((sum, bp) => sum + Number(bp.approvedAmount || 0), 0);
    const totalSpent = budgetPlans.reduce((sum, bp) => sum + Number(bp.spentAmount || 0), 0);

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
      summary: {
        totalPlanned,
        totalApproved,
        totalSpent,
        difference: totalApproved - totalSpent,
      },
    };
  }

  async createSettlement(projectId: number, userId: number, dto: CreateSettlementDto) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Đề tài không tìm thấy');

    if (project.status !== 'COMPLETED' && project.status !== 'FAILED') {
      throw new BadRequestException('Chỉ có thể quyết toán khi đề tài đã kết thúc hoặc không đạt');
    }

    return this.prisma.$transaction(async (tx) => {
      // Update budget plans spent amounts
      for (const bp of dto.budgetItems) {
        await tx.budgetPlan.update({
          where: { id: bp.id },
          data: { spentAmount: bp.spentAmount, settlementStatus: 'SUBMITTED' },
        });
      }

      // Create settlement record
      const settlement = await tx.disbursement.create({
        data: {
          projectId,
          amount: dto.totalSpent,
          reason: dto.reason,
          disbursementDate: new Date(),
          status: 'APPROVED',
          paidById: userId,
          approvedById: userId,
        },
      });

      // Update project budget spent
      await tx.project.update({
        where: { id: projectId },
        data: { budgetSpent: dto.totalSpent },
      });

      return settlement;
    });
  }

  async getStatistics() {
    const totalSettlements = await this.prisma.disbursement.count({
      where: { status: 'APPROVED' },
    });
    const totalAmount = await this.prisma.disbursement.aggregate({
      _sum: { amount: true },
      where: { status: 'APPROVED' },
    });

    return {
      totalSettlements,
      totalAmount: Number(totalAmount._sum.amount || 0),
    };
  }
}
