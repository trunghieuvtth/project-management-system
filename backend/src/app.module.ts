import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ProjectMembersModule } from './modules/project-members/project-members.module';
import { ProgressReportsModule } from './modules/progress-reports/progress-reports.module';
import { BudgetModule } from './modules/budget/budget.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReportsModule } from './modules/reports/reports.module';
import { ReviewPanelsModule } from './modules/review-panels/review-panels.module';
import { SettlementModule } from './modules/settlement/settlement.module';
import { CoreModule } from './core/core.module';

@Module({
  imports: [
    CoreModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    ProjectMembersModule,
    ProgressReportsModule,
    BudgetModule,
    DocumentsModule,
    NotificationsModule,
    ReportsModule,
    ReviewPanelsModule,
    SettlementModule,
  ],
})
export class AppModule {}
