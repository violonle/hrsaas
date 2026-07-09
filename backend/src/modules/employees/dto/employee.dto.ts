import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsEmail,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsIn(['MALE', 'FEMALE', 'OTHER'])
  gender: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsNotEmpty()
  departmentId: string;

  @IsString()
  @IsNotEmpty()
  positionId: string;

  @IsString()
  @IsOptional()
  levelId?: string;

  @IsDateString()
  entryDate: string;

  @IsDateString()
  @IsOptional()
  probationEnd?: string;

  @IsString()
  @IsOptional()
  idCard?: string;

  @IsString()
  @IsOptional()
  education?: string;

  @IsString()
  @IsIn(['PROBATION', 'ACTIVE', 'SUSPENDED', 'TERMINATED'])
  @IsOptional()
  status?: string;
}

export class UpdateEmployeeDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  departmentId?: string;

  @IsString()
  @IsOptional()
  positionId?: string;

  @IsString()
  @IsOptional()
  levelId?: string;

  @IsString()
  @IsIn(['PROBATION', 'ACTIVE', 'SUSPENDED', 'TERMINATED'])
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  remark?: string; // Reason for status change (recorded in history)
}

export class QueryEmployeeDto {
  @IsString()
  @IsOptional()
  keyword?: string; // Search by name or employee no.

  @IsString()
  @IsOptional()
  departmentId?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @Type(() => Number)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsOptional()
  pageSize?: number = 20;
}
