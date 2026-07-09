import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';

class CreateRoleDto {
  @IsString() @IsNotEmpty() roleName: string;
  @IsString() @IsNotEmpty() roleCode: string;
  @IsArray() @IsOptional() permissionIds?: string[];
}

class UpdateRolePermissionsDto {
  @IsArray() permissionIds: string[];
}

@Controller('permissions')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get('tree')
  @RequirePermissions('permission:read')
  getPermissionTree() {
    return this.permissionsService.getPermissionTree();
  }

  @Get('roles')
  @RequirePermissions('permission:read')
  getRoles() {
    return this.permissionsService.getRoles();
  }

  @Post('roles')
  @RequirePermissions('permission:write')
  createRole(@Body() dto: CreateRoleDto) {
    return this.permissionsService.createRole(dto.roleName, dto.roleCode, dto.permissionIds);
  }

  @Put('roles/:id/permissions')
  @RequirePermissions('permission:write')
  updateRolePermissions(@Param('id') id: string, @Body() dto: UpdateRolePermissionsDto) {
    return this.permissionsService.updateRolePermissions(id, dto.permissionIds);
  }
}
