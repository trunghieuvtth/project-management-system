import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { ReportStatus } from '@prisma/client';

@Injectable()
export class ProgressReportsService {
  constructor(private prisma: PrismaService) {}

  async findAll(projectId: number) {
    return this.prisma.progressReport.findMany({
      where: { projectId },
      include: {
        submittedBy: { select: { id: true, fullName: true, email: true } },
        reviewer: { select: { id: true, fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(projectId: number, reportId: number) {
    const report = await this.prisma.progressReport.findUnique({
      where: { id: reportId, projectId },
      include: {
        submittedBy: { select: { id: true, fullName: true, email: true } },
        reviewer: { select: { id: true, fullName: true } },
        project: { select: { id: true, code: true, title: true } },
      },
    });
    if (!report) throw new NotFoundException('Báo cáo không tìm thấy');
    return report;
  }

  async create(projectId: number, userId: number, dto: CreateReportDto) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Đề tài không tìm thấy');
    if (project.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Chỉ có thể báo cáo tiến độ khi đề tài đang thực hiện');
    }

    const existing = await this.prisma.progressReport.findUnique({
      where: { projectId_period: { projectId, period: dto.period } },
    });
    if (existing) {
      throw new BadRequestException('Báo cáo kỳ này đã tồn tại');
    }

    return this.prisma.progressReport.create({
      data: {
        projectId,
        period: dto.period,
        content: dto.content,
        progressPercent: dto.progressPercent,
        difficulties: dto.difficulties,
        nextPlan: dto.nextPlan,
        achievements: dto.achievements,
        submittedById: userId,
        status: 'SUBMITTED',
        submittedAt: new Date(),
      },
      include: {
        submittedBy: { select: { id: true, fullName: true } },
        project: { select: { id: true, code: true } },
      },
    });
  }

  async update(reportId: number, dto: UpdateReportDto) {
    const report = await this.prisma.progressReport.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Báo cáo không tìm thấy');
    return this.prisma.progressReport.update({ where: { id: reportId }, data: dto });
  }

  async review(reportId: number, reviewerId: number, approved: boolean, comment: string) {
    const report = await this.prisma.progressReport.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Báo cáo không tìm thấy');
    if (report.status !== 'SUBMITTED') {
      throw new BadRequestException('Chỉ có thể xem xét báo cáo đã nộp');
    }

    return this.prisma.progressReport.update({
      where: { id: reportId },
      data: {
        status: approved ? 'APPROVED' : 'REJECTED',
        reviewerId,
        reviewComment: comment,
        reviewDate: new Date(),
      },
    });
  }

  async getUpcomingReports() {
    const now = new Date();
    return this.prisma.project.findMany({
      where: {
        status: 'IN_PROGRESS',
        endDate: { gte: now },
      },
      include: {
        leader: { select: { id: true, fullName: true, email: true } },
        progressReports: { where: { status: 'SUBMITTED' }, select: { period: true, submittedAt: true } },
      },
    });
  }
}
