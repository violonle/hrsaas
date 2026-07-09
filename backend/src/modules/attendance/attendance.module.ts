import { Module } from '@nestjs/common';
import { AttendanceController, LeaveRequestsController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AttendanceController, LeaveRequestsController],
  providers: [AttendanceService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
