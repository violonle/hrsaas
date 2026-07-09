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
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto, UpdateEmployeeDto, QueryEmployeeDto } from './dto/employee.dto';
import { TransferEmployeeDto, RegularizeEmployeeDto, ResignEmployeeDto } from './dto/lifecycle.dto';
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

  /** GET /api/employees/:id/history - 员工状态变更历史 */
  @Get(':id/history')
  @RequirePermissions('employee:read')
  async findHistory(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.employeesService.findHistory(id, user.tenantId);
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

  /** POST /api/employees/:id/transfer - 调岗/晋升 */
  @Post(':id/transfer')
  @RequirePermissions('employee:write')
  async transfer(
    @Param('id') id: string,
    @Body() dto: TransferEmployeeDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.employeesService.transfer(id, user.tenantId, dto, user.sub);
  }

  /** POST /api/employees/:id/regularize - 转正 */
  @Post(':id/regularize')
  @RequirePermissions('employee:write')
  async regularize(
    @Param('id') id: string,
    @Body() dto: RegularizeEmployeeDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.employeesService.regularize(id, user.tenantId, dto, user.sub);
  }

  /** POST /api/employees/:id/resign - 离职 */
  @Post(':id/resign')
  @RequirePermissions('employee:write')
  async resign(
    @Param('id') id: string,
    @Body() dto: ResignEmployeeDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.employeesService.resign(id, user.tenantId, dto, user.sub);
  }

  /** DELETE /api/employees/:id - 软删除 */
  @Delete(':id')
  @RequirePermissions('employee:write')
  async remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.employeesService.remove(id, user.tenantId);
  }
}
