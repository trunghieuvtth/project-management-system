import { Module } from '@nestjs/common';
import { ProgressReportsService } from './progress-reports.service';
import { ProgressReportsController } from './progress-reports.controller';
import { PrismaService } from '../../common/services/prisma.service';

@Module({
  controllers: [ProgressReportsController],
  providers: [ProgressReportsService, PrismaService],
  exports: [ProgressReportsService],
})
export class ProgressReportsModule {}
