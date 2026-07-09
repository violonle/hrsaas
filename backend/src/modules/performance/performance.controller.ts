import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { PerformanceService } from './performance.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';

@Controller('performance')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Get('cycles')
  @RequirePermissions('performance:read')
  findCycles() {
    return this.performanceService.findCycles();
  }

  @Post('cycles')
  @RequirePermissions('performance:write')
  createCycle(@Body() dto: any) {
    return this.performanceService.createCycle(dto);
  }

  @Get('cycles/:cycleId/records')
  @RequirePermissions('performance:read')
  findRecords(@Param('cycleId') cycleId: string) {
    return this.performanceService.findRecords(cycleId);
  }

  @Post('records')
  @RequirePermissions('performance:write')
  createRecord(@Body() dto: any) {
    return this.performanceService.createRecord(dto);
  }

  @Put('records/:id/self-eval')
  @RequirePermissions('performance:write')
  submitSelfEval(
    @Param('id') id: string,
    @Body('score') score: number,
    @Body('comment') comment?: string,
  ) {
    return this.performanceService.submitSelfEval(id, score, comment);
  }

  @Put('records/:id/manager-eval')
  @RequirePermissions('performance:write')
  submitManagerEval(
    @Param('id') id: string,
    @Body('score') score: number,
    @Body('comment') comment?: string,
  ) {
    return this.performanceService.submitManagerEval(id, score, comment);
  }

  @Put('records/:id/finalize')
  @RequirePermissions('performance:write')
  finalize(
    @Param('id') id: string,
    @Body('score') score: number,
    @Body('result') result: string,
  ) {
    return this.performanceService.finalize(id, score, result);
  }
}
