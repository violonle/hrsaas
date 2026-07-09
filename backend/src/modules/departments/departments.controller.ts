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
import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('departments')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  /** GET /api/departments - Returns full org tree */
  @Get()
  @RequirePermissions('department:read')
  async getTree(@CurrentUser() user: JwtPayload) {
    return this.departmentsService.getTree(user.tenantId);
  }

  /** POST /api/departments */
  @Post()
  @RequirePermissions('department:write')
  async create(@Body() dto: CreateDepartmentDto, @CurrentUser() user: JwtPayload) {
    return this.departmentsService.create(user.tenantId, dto);
  }

  /** PUT /api/departments/:id */
  @Put(':id')
  @RequirePermissions('department:write')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateDepartmentDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.departmentsService.update(id, user.tenantId, dto);
  }

  /** DELETE /api/departments/:id - Soft delete */
  @Delete(':id')
  @RequirePermissions('department:delete')
  async remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    await this.departmentsService.remove(id, user.tenantId);
    return null;
  }
}
