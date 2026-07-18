import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/document.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('documents')
@Controller('projects/:projectId/documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách hồ sơ đề tài' })
  findAll(@Param('projectId') projectId: string) {
    return this.documentsService.findAll(+projectId);
  }

  @Get(':documentId')
  @ApiOperation({ summary: 'Chi tiết hồ sơ' })
  findOne(@Param('projectId') projectId: string, @Param('documentId') documentId: string) {
    return this.documentsService.findOne(+projectId, +documentId);
  }

  @Post()
  @Roles(UserRole.PROJECT_LEADER, UserRole.DEPARTMENT_HEAD, UserRole.SUPER_ADMIN, UserRole.DIRECTOR)
  @ApiOperation({ summary: 'Upload hồ sơ mới' })
  create(@Param('projectId') projectId: string, @Request() req, @Body() dto: CreateDocumentDto) {
    return this.documentsService.create(+projectId, req.user.id, dto);
  }

  @Delete(':documentId')
  @Roles(UserRole.PROJECT_LEADER, UserRole.DEPARTMENT_HEAD, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Xóa hồ sơ' })
  delete(@Param('projectId') projectId: string, @Param('documentId') documentId: string) {
    return this.documentsService.delete(+projectId, +documentId);
  }
}
