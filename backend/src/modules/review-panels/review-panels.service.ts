import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreatePanelDto } from './dto/create-panel.dto';
import { UpdatePanelDto } from './dto/update-panel.dto';

@Injectable()
export class ReviewPanelsService {
  constructor(private prisma: PrismaService) {}

  async findAll(projectId: number) {
    return this.prisma.reviewPanel.findMany({
      where: { projectId },
      include: {
        chairUser: { select: { id: true, fullName: true, academicTitle: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
      orderBy: { meetingDate: 'desc' },
    });
  }

  async findOne(projectId: number, panelId: number) {
    const panel = await this.prisma.reviewPanel.findUnique({
      where: { id: panelId, projectId },
      include: {
        chairUser: { select: { id: true, fullName: true, academicTitle: true, position: true } },
        createdBy: { select: { id: true, fullName: true } },
        project: { select: { id: true, code: true, title: true } },
      },
    });
    if (!panel) throw new NotFoundException('Hội đồng không tìm thấy');
    return panel;
  }

  async create(projectId: number, userId: number, dto: CreatePanelDto) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Đề tài không tìm thấy');

    if (project.status !== 'SUBMITTED_FINAL' && project.status !== 'REVISED') {
      throw new BadRequestException('Chỉ có thể thành lập hội đồng khi đề tài đã nộp báo cáo kết thúc');
    }

    // Parse members from JSON string
    let members = [];
    if (dto.membersString) {
      try {
        members = JSON.parse(dto.membersString);
      } catch {
        members = [];
      }
    }

    return this.prisma.reviewPanel.create({
      data: {
        projectId,
        panelNumber: dto.panelNumber,
        chairUserId: dto.chairUserId,
        chairName: dto.chairName,
        chairTitle: dto.chairTitle,
        members: members,
        membersString: JSON.stringify(members),
        meetingDate: dto.meetingDate,
        meetingLocation: dto.meetingLocation,
        createdById: userId,
      },
      include: {
        chairUser: { select: { id: true, fullName: true } },
      },
    });
  }

  async updateResult(panelId: number, dto: UpdatePanelDto) {
    const panel = await this.prisma.reviewPanel.findUnique({ where: { id: panelId } });
    if (!panel) throw new NotFoundException('Hội đồng không tìm thấy');

    return this.prisma.reviewPanel.update({
      where: { id: panelId },
      data: {
        result: dto.result,
        scoreOverall: dto.scoreOverall,
        scoreItems: dto.scoreItems,
        conclusion: dto.conclusion,
        revisionDeadline: dto.revisionDeadline,
        minutesPath: dto.minutesPath,
        minutesVersion: (panel.minutesVersion || 1) + 1,
      },
    });
  }

  async getStatistics() {
    const totalPanels = await this.prisma.reviewPanel.count();
    const byResult = await this.prisma.reviewPanel.groupBy({
      by: ['result'],
      _count: true,
    });

    return {
      totalPanels,
      byResult,
    };
  }
}
