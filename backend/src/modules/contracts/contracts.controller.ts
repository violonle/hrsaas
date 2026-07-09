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
import { ContractsService } from './contracts.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('contracts')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Get('expiring')
  @RequirePermissions('contract:read')
  getExpiringSoon(
    @CurrentUser() user: JwtPayload,
    @Query('daysAhead') daysAhead?: string,
  ) {
    return this.contractsService.getExpiringSoon(
      user.tenantId,
      daysAhead ? parseInt(daysAhead, 10) : 30,
    );
  }

  @Get()
  @RequirePermissions('contract:read')
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query('employeeId') employeeId?: string,
  ) {
    return this.contractsService.findAll(user.tenantId, employeeId);
  }

  @Get(':id')
  @RequirePermissions('contract:read')
  findOne(@Param('id') id: string) {
    return this.contractsService.findOne(id);
  }

  @Post()
  @RequirePermissions('contract:write')
  create(@Body() dto: any) {
    return this.contractsService.create(dto);
  }

  @Put(':id')
  @RequirePermissions('contract:write')
  update(@Param('id') id: string, @Body() dto: any) {
    return this.contractsService.update(id, dto);
  }
}
