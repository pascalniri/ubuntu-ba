import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

// Mirror of ApplicabilityStatus enum defined in Prisma schema (not yet exported in client types)
export const APPLICABILITY_STATUSES = [
  'Recommended',
  'Optional',
  'NotRecommended',
  'Contraindicated',
] as const;
export type ApplicabilityStatus = (typeof APPLICABILITY_STATUSES)[number];

export class UpdateApplicabilityDto {
  @ApiProperty({ enum: APPLICABILITY_STATUSES })
  @IsIn(APPLICABILITY_STATUSES)
  status: ApplicabilityStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class BulkUpdateInterventionApplicabilityDto {
  @ApiProperty({ description: 'Goal ID' })
  goalId: string;

  @ApiProperty({ type: [String], description: 'Intervention IDs' })
  interventionIds: string[];

  @ApiProperty({ enum: APPLICABILITY_STATUSES })
  @IsIn(APPLICABILITY_STATUSES)
  status: ApplicabilityStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  notes?: string;
}

export class BulkUpdateMedicineApplicabilityDto {
  @ApiProperty({ description: 'Goal ID' })
  goalId: string;

  @ApiProperty({ type: [String], description: 'Medicine IDs' })
  medicineIds: string[];

  @ApiProperty({ enum: APPLICABILITY_STATUSES })
  @IsIn(APPLICABILITY_STATUSES)
  status: ApplicabilityStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  notes?: string;
}
