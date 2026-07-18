import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { AddMemberDto } from './dto/add-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

@Injectable()
export class ProjectMembersService {
  constructor(private prisma: PrismaService) {}

  async findAll(projectId: number) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException(`Đề tài với ID ${projectId} không tìm thấy`);
    }

    return this.prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            academicTitle: true,
            position: true,
          },
        },
      },
      orderBy: { role: 'asc' },
    });
  }

  async findOne(projectId: number, userId: number) {
    const member = await this.prisma.projectMember.findUnique({
      where: {
        projectId_userId: { projectId, userId },
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            academicTitle: true,
            position: true,
            department: {
              select: { name: true, code: true },
            },
          },
        },
      },
    });

    if (!member) {
      throw new NotFoundException('Thành viên không tìm thấy trong đề tài này');
    }

    return member;
  }

  async addMember(projectId: number, addMemberDto: AddMemberDto) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException(`Đề tài với ID ${projectId} không tìm thấy`);
    }

    // Check if user already exists in project
    const existing = await this.prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId: addMemberDto.userId,
        },
      },
    });
    if (existing) {
      throw new BadRequestException('Người dùng đã là thành viên của đề tài này');
    }

    // Prevent adding same user as leader twice
    if (addMemberDto.role === 'LEADER') {
      const currentLeader = await this.prisma.projectMember.findFirst({
        where: {
          projectId,
          role: 'LEADER',
          status: 'ACTIVE',
        },
      });
      if (currentLeader) {
        throw new BadRequestException('Đề tài đã có chủ nhiệm. Nếu muốn thay đổi, vui lòng cập nhật đề tài.');
      }
    }

    const member = await this.prisma.projectMember.create({
      data: {
        projectId,
        userId: addMemberDto.userId,
        role: addMemberDto.role || 'MEMBER',
        unit: addMemberDto.unit,
        academicTitle: addMemberDto.academicTitle,
        position: addMemberDto.position,
        joinDate: addMemberDto.joinDate || new Date(),
        contributionPercent: addMemberDto.contributionPercent || 0,
        notes: addMemberDto.notes,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            academicTitle: true,
          },
        },
      },
    });

    return member;
  }

  async updateMember(projectId: number, userId: number, updateMemberDto: UpdateMemberDto) {
    const member = await this.prisma.projectMember.findUnique({
      where: {
        projectId_userId: { projectId, userId },
      },
    });

    if (!member) {
      throw new NotFoundException('Thành viên không tìm thấy trong đề tài này');
    }

    // Cannot change role of current leader
    if (updateMemberDto.role && updateMemberDto.role !== member.role && member.role === 'LEADER') {
      throw new BadRequestException('Không thể thay đổi vai trò của chủ nhiệm đề tài. Vui lòng cập nhật qua quản lý đề tài.');
    }

    return this.prisma.projectMember.update({
      where: {
        projectId_userId: { projectId, userId },
      },
      data: updateMemberDto,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  async leaveMember(projectId: number, userId: number) {
    const member = await this.prisma.projectMember.findUnique({
      where: {
        projectId_userId: { projectId, userId },
      },
    });

    if (!member) {
      throw new NotFoundException('Thành viên không tìm thấy trong đề tài này');
    }

    if (member.role === 'LEADER') {
      throw new BadRequestException('Chủ nhiệm không thể tự rời đề tài. Vui lòng chuyển giao cho thành viên khác trước.');
    }

    return this.prisma.projectMember.update({
      where: {
        projectId_userId: { projectId, userId },
      },
      data: {
        status: 'RESIGNED',
        leaveDate: new Date(),
      },
    });
  }

  async getStatistics(projectId: number) {
    const members = await this.prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: {
          select: { fullName: true, academicTitle: true },
        },
      },
    });

    const total = members.length;
    const active = members.filter(m => m.status === 'ACTIVE').length;
    const completed = members.filter(m => m.status === 'COMPLETED').length;
    const resigned = members.filter(m => m.status === 'RESIGNED').length;

    const roles = members.reduce((acc, m) => {
      acc[m.role] = (acc[m.role] || 0) + 1;
      return acc;
    }, {});

    return { total, active, completed, resigned, roles, members };
  }
}
