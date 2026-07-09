import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsNumber,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOfferDto {
  @IsString()
  @IsNotEmpty()
  candidateId: string;

  @IsString()
  @IsOptional()
  jobId?: string;

  @IsString()
  @IsNotEmpty()
  position: string;

  @Type(() => Number)
  @IsNumber()
  salary: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  @IsOptional()
  expiresAt?: string;

  @IsString()
  @IsOptional()
  remark?: string;
}

export class UpdateOfferDto {
  @IsString()
  @IsOptional()
  position?: string;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  salary?: number;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  expiresAt?: string;

  @IsString()
  @IsOptional()
  remark?: string;
}

export class QueryOfferDto {
  @IsString()
  @IsOptional()
  candidateId?: string;

  @IsString()
  @IsIn(['DRAFT', 'PENDING_APPROVAL', 'SENT', 'ACCEPTED', 'DECLINED'])
  @IsOptional()
  status?: string;
}

export class CreateInterviewDto {
  @IsString()
  @IsNotEmpty()
  candidateId: string;

  @IsString()
  @IsOptional()
  jobId?: string;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  round?: number;

  @IsDateString()
  scheduledAt: string;

  @IsString()
  @IsNotEmpty()
  interviewers: string; // JSON array string of interviewer names/ids

  @IsString()
  @IsOptional()
  feedback?: string;
}

export class UpdateInterviewDto {
  @IsString()
  @IsIn(['PASS', 'FAIL', 'PENDING'])
  @IsOptional()
  result?: string;

  @IsString()
  @IsOptional()
  feedback?: string;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  round?: number;
}
