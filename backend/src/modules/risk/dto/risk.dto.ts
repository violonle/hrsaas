import { IsString, IsOptional, IsIn, IsObject, IsArray, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ScanScopeDto {
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  department_ids?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  employee_ids?: string[];
}

export class ScanRiskDto {
  @IsString()
  @IsIn(['full', 'incremental'])
  @IsOptional()
  mode?: string = 'incremental';

  @IsObject()
  @IsOptional()
  scope?: ScanScopeDto;
}

export class QueryRiskDto {
  @IsString()
  @IsIn(['all', 'open', 'closed'])
  @IsOptional()
  status?: string = 'all';

  @IsString()
  @IsIn(['high', 'medium', 'low', 'all'])
  @IsOptional()
  risk_level?: string = 'all';

  @IsString()
  @IsIn(['employee', 'department', 'all'])
  @IsOptional()
  target_type?: string = 'all';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page_size?: number = 20;
}

export class CreateFollowupDto {
  @IsString()
  followup_action: string;

  @IsString()
  followup_note: string;

  @IsString()
  @IsIn(['in_progress', 'completed'])
  followup_status: string;
}

export class UpdateRiskStatusDto {
  @IsString()
  @IsIn(['open', 'closed'])
  status: string;
}
