import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  /**
   * Full-text search across projects
   */
  async searchProjects(query: string, filters?: {
    status?: string;
    type?: string;
    field?: string;
    departmentId?: number;
    dateFrom?: string;
    dateTo?: string;
  }) {
    const where: any = {
      title: { contains: query, mode: 'insensitive' }
    };

    if (filters?.status) where.status = filters.status;
    if (filters?.type) where.type = filters.type;
    if (filters?.field) where.field = filters.field;
    if (filters?.departmentId) where.departmentId = filters.departmentId;
    if (filters?.dateFrom) where.startDate = { gte: new Date(filters.dateFrom) };
    if (filters?.dateTo) where.endDate = { lte: new Date(filters.dateTo) };

    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: {
          leader: { select: { fullName: true } },
          department: { select: { name: true } },
        },
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        take: 50,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      query,
      total,
      projects: projects.map(p => ({
        id: p.id,
        code: p.code,
        title: p.title,
        status: p.status,
        type: p.type,
        leader: p.leader.fullName,
        department: p.department?.name,
        createdAt: p.createdAt,
      })),
    };
  }

  /**
   * Search users
   */
  async searchUsers(query: string) {
    const users = await this.prisma.user.findMany({
      where: {
        OR: [
          { fullName: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        academicTitle: true,
        position: true,
        department: { select: { name: true } },
      },
      take: 20,
    });

    return users;
  }

  /**
   * Search documents
   */
  async searchDocuments(projectId: number, query: string) {
    const documents = await this.prisma.document.findMany({
      where: {
        projectId,
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { fileName: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: {
        uploadedBy: { select: { fullName: true } },
      },
    });

    return documents;
  }
}
