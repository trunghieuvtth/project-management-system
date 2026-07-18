import { Module } from '@nestjs/common';
import { ProjectMembersService } from './project-members.service';
import { ProjectMembersController } from './project-members.controller';
import { PrismaService } from '../../common/services/prisma.service';

@Module({
  controllers: [ProjectMembersController],
  providers: [ProjectMembersService, PrismaService],
  exports: [ProjectMembersService],
})
export class ProjectMembersModule {}
