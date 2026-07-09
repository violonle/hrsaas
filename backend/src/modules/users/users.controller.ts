import { Controller, Get, Post, Body, Param, Put, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { IsString, IsNotEmpty, IsOptional, IsArray, MinLength } from 'class-validator';

class CreateUserDto {
  @IsString() @IsNotEmpty() username: string;
  @IsString() @MinLength(8) password: string;
  @IsArray() @IsOptional() roleIds?: string[];
}

class AssignRolesDto {
  @IsArray() roleIds: string[];
}

@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @RequirePermissions('user:read')
  findAll(@CurrentUser() user: JwtPayload) {
    return this.usersService.findAll(user.tenantId);
  }

  @Post()
  @RequirePermissions('user:write')
  create(@Body() dto: CreateUserDto, @CurrentUser() user: JwtPayload) {
    return this.usersService.create(user.tenantId, dto.username, dto.password, dto.roleIds);
  }

  @Put(':id/roles')
  @RequirePermissions('user:write')
  assignRoles(@Param('id') id: string, @Body() dto: AssignRolesDto) {
    return this.usersService.assignRoles(id, dto.roleIds);
  }
}
