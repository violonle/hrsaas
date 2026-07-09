import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TrainingService } from './training.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('training')
export class TrainingController {
  constructor(private readonly trainingService: TrainingService) {}

  // ──────────────── Courses ────────────────

  @Get('courses')
  @RequirePermissions('employee:read')
  findCourses(
    @Query() query: { keyword?: string; status?: number },
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.trainingService.findCourses(query);
  }

  @Post('courses')
  @RequirePermissions('employee:write')
  createCourse(
    @Body()
    dto: {
      name: string;
      teacher?: string;
      duration: number;
      description?: string;
      status?: number;
    },
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.trainingService.createCourse(dto);
  }

  @Put('courses/:id')
  @RequirePermissions('employee:write')
  updateCourse(
    @Param('id') id: string,
    @Body()
    dto: {
      name?: string;
      teacher?: string;
      duration?: number;
      description?: string;
      status?: number;
    },
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.trainingService.updateCourse(id, dto);
  }

  @Delete('courses/:id')
  @RequirePermissions('employee:write')
  deleteCourse(
    @Param('id') id: string,
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.trainingService.deleteCourse(id);
  }

  // ──────────────── Records ────────────────

  @Get('records')
  @RequirePermissions('employee:read')
  findRecords(
    @Query('employeeId') employeeId?: string,
    @Query('courseId') courseId?: string,
    @CurrentUser() _user?: JwtPayload,
  ) {
    return this.trainingService.findRecords(employeeId, courseId);
  }

  @Post('enroll')
  @RequirePermissions('employee:write')
  enroll(
    @Body('employeeId') employeeId: string,
    @Body('courseId') courseId: string,
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.trainingService.enroll(employeeId, courseId);
  }

  @Put('records/:id/complete')
  @RequirePermissions('employee:write')
  completeTraining(
    @Param('id') id: string,
    @Body('score') score?: number,
    @CurrentUser() _user?: JwtPayload,
  ) {
    return this.trainingService.completeTraining(id, score);
  }
}
