import { Module } from '@nestjs/common';
import { ReviewPanelsService } from './review-panels.service';
import { ReviewPanelsController } from './review-panels.controller';
import { PrismaService } from '../../common/services/prisma.service';

@Module({
  controllers: [ReviewPanelsController],
  providers: [ReviewPanelsService, PrismaService],
  exports: [ReviewPanelsService],
})
export class ReviewPanelsModule {}
