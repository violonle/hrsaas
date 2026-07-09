import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { RecruitmentModule } from './modules/recruitment/recruitment.module';
import { ContractsModule } from './modules/contracts/contracts.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { SalaryModule } from './modules/salary/salary.module';
import { PerformanceModule } from './modules/performance/performance.module';
// New modules
import { PositionsModule } from './modules/positions/positions.module';
import { TrainingModule } from './modules/training/training.module';
import { ApprovalModule } from './modules/approval/approval.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AiAssistantModule } from './modules/ai-assistant/ai-assistant.module';
import { RiskModule } from './modules/risk/risk.module';
import { BenefitsModule } from './modules/benefits/benefits.module';

@Module({
  imports: [
    // Load environment variables globally
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Prisma database module (global)
    PrismaModule,
    // Feature modules
    AuthModule,
    UsersModule,
    PermissionsModule,
    DepartmentsModule,
    EmployeesModule,
    RecruitmentModule,
    ContractsModule,
    AttendanceModule,
    SalaryModule,
    PerformanceModule,
    // Extended modules
    PositionsModule,
    TrainingModule,
    ApprovalModule,
    DashboardModule,
    AiAssistantModule,
    RiskModule,
    BenefitsModule,
  ],
})
export class AppModule {}
