import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { PositionsService } from './positions.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

// ──────────────── /positions ────────────────

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('positions')
export class PositionsController {
  constructor(private readonly positionsService: PositionsService) {}

  @Get()
  @RequirePermissions('employee:read')
  findAllPositions(@CurrentUser() _user: JwtPayload) {
    return this.positionsService.findAllPositions();
  }

  @Post()
  @RequirePermissions('employee:write')
  createPosition(
    @Body()
    dto: {
      positionName: string;
      positionCode: string;
      description?: string;
      requirement?: string;
      levelId?: string;
      status?: number;
    },
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.positionsService.createPosition(dto);
  }

  @Put(':id')
  @RequirePermissions('employee:write')
  updatePosition(
    @Param('id') id: string,
    @Body()
    dto: {
      positionName?: string;
      positionCode?: string;
      description?: string;
      requirement?: string;
      levelId?: string;
      status?: number;
    },
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.positionsService.updatePosition(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('employee:write')
  deletePosition(
    @Param('id') id: string,
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.positionsService.deletePosition(id);
  }
}

// ──────────────── /job-levels ────────────────

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('job-levels')
export class JobLevelsController {
  constructor(private readonly positionsService: PositionsService) {}

  @Get()
  @RequirePermissions('employee:read')
  findAllLevels(@CurrentUser() _user: JwtPayload) {
    return this.positionsService.findAllLevels();
  }

  @Post()
  @RequirePermissions('employee:write')
  createLevel(
    @Body()
    dto: {
      levelName: string;
      levelCode: string;
      description?: string;
      sort?: number;
    },
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.positionsService.createLevel(dto);
  }

  @Put(':id')
  @RequirePermissions('employee:write')
  updateLevel(
    @Param('id') id: string,
    @Body()
    dto: {
      levelName?: string;
      levelCode?: string;
      description?: string;
      sort?: number;
    },
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.positionsService.updateLevel(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('employee:write')
  deleteLevel(
    @Param('id') id: string,
    @CurrentUser() _user: JwtPayload,
  ) {
    return this.positionsService.deleteLevel(id);
  }
}
