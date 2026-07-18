import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(page = 1, pageSize = 20, search = '', role?: UserRole, departmentId?: number) {
    const skip = (page - 1) * pageSize;
    const where: any = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
      ];
    }
    if (role) {
      where.role = role;
    }
    if (departmentId) {
      where.departmentId = departmentId;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          department: {
            select: { name: true, code: true },
          },
          _count: {
            select: {
              projectMembers: true,
              submittedProjects: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        department: {
          select: { name: true, code: true },
        },
        _count: {
          select: {
            projectMembers: true,
            submittedProjects: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`Người dùng với ID ${id} không tìm thấy`);
    }

    return user;
  }

  async create(createUserDto: CreateUserDto) {
    // Check if email exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });
    if (existingUser) {
      throw new ConflictException('Email đã tồn tại trong hệ thống');
    }

    const { password, ...userData } = createUserDto;

    // Hash password
    const bcrypt = await import('bcrypt');
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await this.prisma.user.create({
      data: {
        ...userData,
        passwordHash,
        isVerified: userData.role === 'SUPER_ADMIN', // Auto-verify admin
      },
      include: {
        department: {
          select: { name: true, code: true },
        },
      },
    });

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`Người dùng với ID ${id} không tìm thấy`);
    }

    const { password, ...updateData } = updateUserDto;

    if (password) {
      const bcrypt = await import('bcrypt');
      updateData.passwordHash = await bcrypt.hash(password, 12);
    }

    // Check email uniqueness if updating email
    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: updateData.email },
      });
      if (existingUser) {
        throw new ConflictException('Email đã tồn tại trong hệ thống');
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: updateData,
      include: {
        department: {
          select: { name: true, code: true },
        },
      },
    });

    return updatedUser;
  }

  async updateRole(id: number, role: UserRole) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`Người dùng với ID ${id} không tìm thấy`);
    }

    // Prevent changing own role to SUPER_ADMIN without being SUPER_ADMIN
    if (role === 'SUPER_ADMIN' && user.role !== 'SUPER_ADMIN') {
      throw new BadRequestException('Chỉ có thể gán vai trò SUPER_ADMIN cho người dùng hiện có vai trò này');
    }

    return this.prisma.user.update({
      where: { id },
      data: { role },
      include: {
        department: {
          select: { name: true, code: true },
        },
      },
    });
  }

  async toggleActive(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`Người dùng với ID ${id} không tìm thấy`);
    }

    return this.prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
    });
  }

  async delete(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`Người dùng với ID ${id} không tìm thấy`);
    }

    // Prevent deleting self or SUPER_ADMIN
    if (user.role === 'SUPER_ADMIN') {
      throw new BadRequestException('Không thể xóa tài khoản SUPER_ADMIN');
    }

    return this.prisma.user.delete({
      where: { id },
    });
  }

  async getStats() {
    const totalUsers = await this.prisma.user.count();
    const activeUsers = await this.prisma.user.count({ where: { isActive: true } });
    const usersByRole = await this.prisma.user.groupBy({
      by: ['role'],
      _count: true,
    });

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      usersByRole,
    };
  }
}
