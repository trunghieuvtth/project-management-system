import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProjectMembersService } from './project-members.service';
import { AddMemberDto, UpdateMemberDto } from './dto/member.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('project-members')
@Controller('projects/:projectId/members')
@UseGuards(JwtAuthGuard)
export class ProjectMembersController {
  constructor(private membersService: ProjectMembersService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách thành viên đề tài' })
  findAll(@Param('projectId') projectId: string) {
    return this.membersService.findAll(+projectId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Thống kê thành viên đề tài' })
  getStats(@Param('projectId') projectId: string) {
    return this.membersService.getStatistics(+projectId);
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Thông tin thành viên' })
  findOne(@Param('projectId') projectId: string, @Param('userId') userId: string) {
    return this.membersService.findOne(+projectId, +userId);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'Thêm thành viên vào đề tài' })
  addMember(@Param('projectId') projectId: string, @Body() dto: AddMemberDto) {
    return this.membersService.addMember(+projectId, dto);
  }

  @Put(':userId')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'Cập nhật thông tin thành viên' })
  updateMember(
    @Param('projectId') projectId: string,
    @Param('userId') userId: string,
    @Body() dto: UpdateMemberDto,
  ) {
    return this.membersService.updateMember(+projectId, +userId, dto);
  }

  @Delete(':userId')
  @ApiOperation({ summary: 'Rời đề tài (thành viên tự nguyện)' })
  leaveMember(
    @Param('projectId') projectId: string,
    @Param('userId') userId: string,
    @Request() req,
  ) {
    // Only self or admin can leave
    if (req.user.id !== +userId && req.user.role !== 'SUPER_ADMIN') {
      const { ForbiddenException } = require('@nestjs/common');
      throw new ForbiddenException('Chỉ có thể rời đề tài của chính mình');
    }
    return this.membersService.leaveMember(+projectId, +userId);
  }
}
