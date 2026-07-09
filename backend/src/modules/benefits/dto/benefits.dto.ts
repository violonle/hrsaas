import { IsString, IsNotEmpty, IsOptional, IsNumber, IsDateString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInsuranceDto {
  @IsString() @IsNotEmpty() employeeId: string;
  @IsString() @IsNotEmpty() month: string; // YYYY-MM
  @Type(() => Number) @IsNumber() @IsOptional() pensionBase?: number;
  @Type(() => Number) @IsNumber() @IsOptional() housingFundBase?: number;
  @Type(() => Number) @IsNumber() @IsOptional() pensionPersonal?: number;
  @Type(() => Number) @IsNumber() @IsOptional() medicalPersonal?: number;
  @Type(() => Number) @IsNumber() @IsOptional() unemploymentPersonal?: number;
  @Type(() => Number) @IsNumber() @IsOptional() housingFundPersonal?: number;
  @IsString() @IsOptional() remark?: string;
}

export class CreateWelfareDto {
  @IsString() @IsNotEmpty() employeeId: string;
  @IsString() @IsIn(['BIRTHDAY', 'FESTIVAL', 'SUBSIDY', 'BONUS', 'GIFT', 'CHECKUP', 'INSURANCE', 'OTHER'])
  type: string;
  @IsString() @IsNotEmpty() name: string;
  @Type(() => Number) @IsNumber() amount: number;
  @IsDateString() date: string;
  @IsString() @IsOptional() description?: string;
}
