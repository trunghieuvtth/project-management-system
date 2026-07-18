import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(projectId: number, docType?: string) {
    const where: any = { projectId };
    if (docType) where.docType = docType;

    return this.prisma.document.findMany({
      where,
      include: {
        uploadedBy: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(projectId: number, documentId: number) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId, projectId },
      include: {
        uploadedBy: { select: { id: true, fullName: true, email: true } },
      },
    });
    if (!doc) throw new NotFoundException('Hồ sơ không tìm thấy');
    return doc;
  }

  async create(projectId: number, userId: number, dto: CreateDocumentDto) {
    const document = await this.prisma.document.create({
      data: {
        projectId,
        docType: dto.docType,
        title: dto.title,
        description: dto.description,
        fileName: dto.fileName,
        filePath: `/uploads/${uuidv4()}-${dto.fileName}`,
        fileSize: dto.fileSize,
        mimeType: dto.mimeType,
        uploadedById: userId,
        status: 'ACTIVE',
      },
      include: {
        uploadedBy: { select: { id: true, fullName: true } },
      },
    });

    // Create notification
    await this.createNotification(projectId, userId, 'DOCUMENT_UPLOADED', `Hồ sơ mới được upload: ${dto.title || dto.fileName}`);

    return document;
  }

  async delete(projectId: number, documentId: number) {
    const doc = await this.prisma.document.findUnique({ where: { id: documentId, projectId } });
    if (!doc) throw new NotFoundException('Hồ sơ không tìm thấy');
    return this.prisma.document.update({
      where: { id: documentId },
      data: { status: 'DELETED' },
    });
  }

  private async createNotification(projectId: number, userId: number, type: string, title: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { leader: true },
    });
    if (!project?.leaderId) return;

    await this.prisma.notification.create({
      data: {
        userId: project.leaderId,
        type: type as any,
        title,
        link: `/projects/${projectId}`,
        createdById: userId,
      },
    });
  }
}
