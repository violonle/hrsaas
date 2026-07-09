import { IsString, IsNotEmpty, IsOptional, IsDateString } from 'class-validator';

/** 调岗/晋升 */
export class TransferEmployeeDto {
  @IsString()
  @IsOptional()
  departmentId?: string;

  @IsString()
  @IsOptional()
  positionId?: string;

  @IsString()
  @IsOptional()
  levelId?: string;

  @IsDateString()
  @IsOptional()
  effectiveDate?: string;

  @IsString()
  @IsOptional()
  remark?: string; // 调动原因
}

/** 转正 */
export class RegularizeEmployeeDto {
  @IsDateString()
  @IsOptional()
  regularizeDate?: string; // 转正生效日期

  @IsString()
  @IsOptional()
  evaluation?: string; // 转正评估意见

  @IsString()
  @IsOptional()
  remark?: string;
}

/** 离职 */
export class ResignEmployeeDto {
  @IsDateString()
  @IsNotEmpty()
  lastWorkingDate: string; // 最后工作日

  @IsString()
  @IsNotEmpty()
  reason: string; // 离职原因

  @IsString()
  @IsOptional()
  handoverTo?: string; // 交接人 (employee id 或 姓名)

  @IsString()
  @IsOptional()
  remark?: string;
}
