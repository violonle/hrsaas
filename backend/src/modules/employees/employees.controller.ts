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
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto, UpdateEmployeeDto, QueryEmployeeDto } from './dto/employee.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('employees')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  /** GET /api/employees?keyword=&departmentId=&status=&page=1&pageSize=20 */
  @Get()
  @RequirePermissions('employee:read')
  async findAll(@Query() query: QueryEmployeeDto, @CurrentUser() user: JwtPayload) {
    return this.employeesService.findAll(user.tenantId, query);
  }

  /** GET /api/employees/:id */
  @Get(':id')
  @RequirePermissions('employee:read')
  async findOne(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.employeesService.findOne(id, user.tenantId);
  }

  /** POST /api/employees */
  @Post()
  @RequirePermissions('employee:write')
  async create(@Body() dto: CreateEmployeeDto, @CurrentUser() user: JwtPayload) {
    return this.employeesService.create(user.tenantId, dto, user.sub);
  }

  /** PUT /api/employees/:id */
  @Put(':id')
  @RequirePermissions('employee:write')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.employeesService.update(id, user.tenantId, dto, user.sub);
  }
}
