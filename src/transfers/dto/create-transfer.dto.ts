import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateTransferDto {
  @IsString()
  @IsNotEmpty()
  toFacilityId!: string; // UUID string

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{4}-\d{2}-\d{2}$/u, {
    message: 'transferDate must be in YYYY-MM-DD format',
  })
  transferDate!: string; // YYYY-MM-DD

  @IsOptional()
  @IsString()
  @Matches(/^\d{2}:\d{2}$/u, {
    message: 'transferTime must be in HH:mm format',
  })
  transferTime?: string; // HH:mm

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  reason!: string;

  @IsEnum(['ROUTINE', 'URGENT', 'EMERGENCY'] as any, {
    message: 'urgencyLevel must be one of ROUTINE, URGENT, EMERGENCY',
  })
  urgencyLevel!: 'ROUTINE' | 'URGENT' | 'EMERGENCY';

  @IsOptional()
  @IsString()
  @MaxLength(255)
  contactPerson?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  contactPhone?: string;
}
