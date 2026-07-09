import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RecruitmentService } from './recruitment.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('jobs')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RecruitmentController {
  constructor(private readonly recruitmentService: RecruitmentService) {}

  @Get()
  @RequirePermissions('recruitment:read')
  findJobs(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
    @Query('departmentId') departmentId?: string,
  ) {
    return this.recruitmentService.findJobs({
      tenantId: user.tenantId,
      status,
      departmentId,
    });
  }

  @Post()
  @RequirePermissions('recruitment:write')
  createJob(@Body() dto: any) {
    return this.recruitmentService.createJob(dto);
  }

  @Put(':id')
  @RequirePermissions('recruitment:write')
  updateJob(@Param('id') id: string, @Body() dto: any) {
    return this.recruitmentService.updateJob(id, dto);
  }

  @Get(':jobId/candidates')
  @RequirePermissions('recruitment:read')
  findCandidates(@Param('jobId') jobId: string) {
    return this.recruitmentService.findCandidates(jobId);
  }
}

@Controller('candidates')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class CandidatesController {
  constructor(private readonly recruitmentService: RecruitmentService) {}

  @Post()
  @RequirePermissions('recruitment:write')
  createCandidate(@Body() dto: any) {
    return this.recruitmentService.createCandidate(dto);
  }

  @Put(':id/stage')
  @RequirePermissions('recruitment:write')
  updateCandidateStage(
    @Param('id') id: string,
    @Body('stage') stage: string,
  ) {
    return this.recruitmentService.updateCandidateStage(id, stage);
  }
}
