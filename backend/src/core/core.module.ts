import { Module } from '@nestjs/common';
import { PrismaService } from '../common/services/prisma.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [AuthModule, UsersModule],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class CoreModule {}
