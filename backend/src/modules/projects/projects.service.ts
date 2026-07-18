import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    page = 1,
    pageSize = 20,
    search = '',
    status?: string,
    type?: string,
    field?: string,
    leaderId?: number,
  ) {
    const skip = (page - 1) * pageSize;
    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { summary: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (status) where.status = status;
    if (type) where.type = type;
    if (field) where.field = field;
    if (leaderId) where.leaderId = leaderId;

    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          leader: {
            select: { id: true, fullName: true, email: true, academicTitle: true },
          },
          department: {
            select: { id: true, name: true, code: true },
          },
          members: {
            where: { status: 'ACTIVE' },
            include: {
              user: {
                select: { id: true, fullName: true, academicTitle: true },
              },
            },
          },
          _count: {
            select: {
              progressReports: true,
              documents: true,
              disbursements: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      projects,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findOne(id: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        leader: {
          select: { id: true, fullName: true, email: true, phone: true, academicTitle: true },
        },
        department: {
          select: { id: true, name: true, code: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, fullName: true, academicTitle: true, position: true },
            },
          },
        },
        progressReports: {
          orderBy: { createdAt: 'desc' },
        },
        budgetPlans: true,
        documents: {
          where: { status: 'ACTIVE' },
        },
        reviewPanels: {
          orderBy: { meetingDate: 'desc' },
        },
        disbursements: {
          orderBy: { disbursementDate: 'desc' },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Đề tài với ID ${id} không tìm thấy`);
    }

    return project;
  }

  async create(createProjectDto: CreateProjectDto) {
    const project = await this.prisma.project.create({
      data: {
        ...createProjectDto,
        status: 'DRAFT',
        budgetRemaining: createProjectDto.budgetPlanned,
      },
      include: {
        leader: {
          select: { id: true, fullName: true },
        },
        department: {
          select: { id: true, name: true },
        },
      },
    });

    return project;
  }

  async update(id: number, updateProjectDto: UpdateProjectDto) {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException(`Đề tài với ID ${id} không tìm thấy`);
    }

    // Check if status change requires approval
    const statusChangeAllowed = [
      'DRAFT', 'PENDING_REVIEW', 'REJECTED', 'REVISED',
    ].includes(project.status);

    if (updateProjectDto.status && !statusChangeAllowed) {
      throw new BadRequestException(
        `Không thể thay đổi trạng thái từ ${project.status}. Đề tài phải ở trạng thái nháp hoặc bị từ chối.`,
      );
    }

    return this.prisma.project.update({
      where: { id },
      data: updateProjectDto,
    });
  }

  async submit(id: number, userId: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException(`Đề tài với ID ${id} không tìm thấy`);
    }

    if (project.status !== 'DRAFT') {
      throw new BadRequestException('Chỉ có thể nộp đề tài ở trạng thái nháp');
    }

    return this.prisma.project.update({
      where: { id },
      data: {
        status: 'PENDING_REVIEW',
        submittedById: userId,
        submittedAt: new Date(),
      },
    });
  }

  async approve(id: number, userId: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException(`Đề tài với ID ${id} không tìm thấy`);
    }

    if (project.status !== 'PENDING_REVIEW') {
      throw new BadRequestException('Đề tài phải ở trạng thái đang chờ xét duyệt');
    }

    return this.prisma.project.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedById: userId,
        approvedAt: new Date(),
      },
    });
  }

  async reject(id: number, userId: number, reason: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException(`Đề tài với ID ${id} không tìm thấy`);
    }

    if (project.status !== 'PENDING_REVIEW') {
      throw new BadRequestException('Đề tài phải ở trạng thái đang chờ xét duyệt');
    }

    return this.prisma.project.update({
      where: { id },
      data: {
        status: 'REJECTED',
        approvedById: userId,
        approvedAt: new Date(),
      },
    });
  }

  async getStats() {
    const totalProjects = await this.prisma.project.count();
    const projectsByStatus = await this.prisma.project.groupBy({
      by: ['status'],
      _count: true,
    });
    const projectsByType = await this.prisma.project.groupBy({
      by: ['type'],
      _count: true,
    });

    const totalBudget = await this.prisma.project.aggregate({
      _sum: { budgetApproved: true, budgetSpent: true },
    });

    return {
      totalProjects,
      projectsByStatus,
      projectsByType,
      totalBudgetApproved: totalBudget._sum.budgetApproved || 0,
      totalBudgetSpent: totalBudget._sum.budgetSpent || 0,
    };
  }
}
