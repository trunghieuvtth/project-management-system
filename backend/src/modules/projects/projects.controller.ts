import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('projects')
@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách đề tài' })
  findAll(
    @Query('page') page: string = '1',
    @Query('pageSize') pageSize: string = '20',
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('field') field?: string,
    @Query('leaderId') leaderId?: number,
  ) {
    return this.projectsService.findAll(
      parseInt(page),
      parseInt(pageSize),
      search,
      status,
      type,
      field,
      leaderId,
    );
  }

  @Get('stats')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.DEPUTY_DIRECTOR)
  @ApiOperation({ summary: 'Thống kê đề tài' })
  getStats() {
    return this.projectsService.getStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy thông tin chi tiết đề tài' })
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(+id);
  }

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.DEPARTMENT_HEAD, UserRole.PROJECT_LEADER)
  @ApiOperation({ summary: 'Tạo đề tài mới' })
  create(@Body() createProjectDto: CreateProjectDto) {
    return this.projectsService.create(createProjectDto);
  }

  @Put(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.DIRECTOR, UserRole.DEPARTMENT_HEAD, UserRole.PROJECT_LEADER)
  @ApiOperation({ summary: 'Cập nhật đề tài' })
  update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto) {
    return this.projectsService.update(+id, updateProjectDto);
  }

  @Post(':id/submit')
  @Roles(UserRole.PROJECT_LEADER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Nộp đề tài phê duyệt' })
  submit(@Param('id') id: string, @Request() req) {
    return this.projectsService.submit(+id, req.user.id);
  }

  @Post(':id/approve')
  @Roles(UserRole.DIRECTOR, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Phê duyệt đề tài' })
  approve(@Param('id') id: string, @Request() req) {
    return this.projectsService.approve(+id, req.user.id);
  }

  @Post(':id/reject')
  @Roles(UserRole.DIRECTOR, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Từ chối đề tài' })
  reject(@Param('id') id: string, @Request() req, @Body('reason') reason: string) {
    return this.projectsService.reject(+id, req.user.id, reason);
  }
}
