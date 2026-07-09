import { IsString, IsNotEmpty, IsOptional, IsDateString, IsNumber, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateShiftDto {
  @IsString() @IsNotEmpty() name: string;
  @IsString() @IsNotEmpty() startTime: string;
  @IsString() @IsNotEmpty() endTime: string;
  @Type(() => Number) @IsNumber() @IsOptional() lateAfter?: number;
  @Type(() => Number) @IsNumber() @IsOptional() earlyLeaveBefore?: number;
  @Type(() => Number) @IsNumber() @IsOptional() restMinutes?: number;
}

export class UpdateShiftDto {
  @IsString() @IsOptional() name?: string;
  @IsString() @IsOptional() startTime?: string;
  @IsString() @IsOptional() endTime?: string;
  @Type(() => Number) @IsNumber() @IsOptional() lateAfter?: number;
  @Type(() => Number) @IsNumber() @IsOptional() earlyLeaveBefore?: number;
  @Type(() => Number) @IsNumber() @IsOptional() restMinutes?: number;
  @Type(() => Number) @IsNumber() @IsOptional() status?: number;
}

export class CreateOvertimeDto {
  @IsString() @IsNotEmpty() employeeId: string;
  @IsDateString() startDate: string;
  @IsDateString() endDate: string;
  @Type(() => Number) @IsNumber() hours: number;
  @IsString() @IsOptional() reason?: string;
}

export class CreateBusinessTripDto {
  @IsString() @IsNotEmpty() employeeId: string;
  @IsDateString() @IsNotEmpty() startDate: string;
  @IsDateString() @IsNotEmpty() endDate: string;
  @IsString() @IsNotEmpty() destination: string;
  @IsString() @IsOptional() purpose?: string;
}

export class CreateAbnormalDto {
  @IsString() @IsNotEmpty() employeeId: string;
  @IsDateString() @IsNotEmpty() date: string;
  @IsString() @IsIn(['LATE', 'EARLY_LEAVE', 'ABSENT', 'MISSING_PUNCH']) type: string;
  @IsString() @IsOptional() reason?: string;
}

export class HandleAbnormalDto {
  @IsString() @IsIn(['APPROVED', 'REJECTED']) approvalStatus: string;
  @IsString() @IsOptional() remark?: string;
}

export class AssignShiftDto {
  @IsString() @IsNotEmpty() employeeId: string;
  @IsString() @IsNotEmpty() shiftId: string;
  @IsDateString() @IsNotEmpty() startDate: string;
  @IsDateString() @IsOptional() endDate?: string;
}
