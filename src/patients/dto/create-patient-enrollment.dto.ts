import { EnrollmentType, HIVStatus } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class EnrollmentInfoDto {
  @ApiProperty({ enum: EnrollmentType, example: EnrollmentType.New })
  enrollmentType: EnrollmentType;

  @ApiProperty({ example: false })
  transferIn: boolean;

  @ApiPropertyOptional({ example: false })
  isSelfReferred?: boolean;

  @ApiPropertyOptional({ example: false })
  notReferred?: boolean;

  @ApiPropertyOptional({
    description: 'Referred facility id (when applicable)',
    example: '8e9b8be6-00aa-41a4-a5c0-3d9c9f1cb2db',
  })
  facilityId?: string;

  @ApiProperty({ example: '2026' })
  registrationYear: string;

  @ApiProperty({ example: 'Breast Cancer' })
  primaryDiagnosis: string;

  @ApiProperty({
    description: 'Diagnosis date',
    example: '2026-03-08T00:00:00.000Z',
  })
  diagnosisDate: Date;

  @ApiProperty({ example: 'Stage II' })
  diagnosisStage: string;

  @ApiProperty({ type: [String], example: ['Hypertension'] })
  secondaryDiagnoses: string[];

  @ApiProperty({ example: 2 })
  ecogScale: number;

  @ApiPropertyOptional({ example: 50 })
  ppsScale?: number;

  @ApiPropertyOptional({
    description:
      'Preferred input from frontend: pain severity name (resolved to painSeverityId by backend)',
    example: 'Severe',
  })
  painSeverity?: string;

  @ApiPropertyOptional({
    description:
      'Optional fallback input: pain severity id. Normally backend resolves this from painSeverity name.',
    example: '2f2d4f56-2f2d-4f56-a111-111111111111',
  })
  painSeverityId?: string;

  @ApiPropertyOptional({
    description:
      'Patient enrollment date. This is stored on the patient record when enrollment is created or updated.',
    example: '2026-03-08T00:00:00.000Z',
  })
  enrollmentDate?: Date | string;
}

export class CreatePatientEnrollmentDto {
  @ApiProperty({ type: () => EnrollmentInfoDto })
  @ValidateNested()
  @Type(() => EnrollmentInfoDto)
  enrollmentInfo: EnrollmentInfoDto;

  @ApiProperty({
    description: 'HIV status',
    enum: HIVStatus,
    example: HIVStatus.Positive,
  })
  @IsEnum(HIVStatus)
  @IsOptional()
  hivStatus?: HIVStatus;

  static validateFacilityId(enrollmentInfo: EnrollmentInfoDto) {
    const { transferIn, isSelfReferred, notReferred, facilityId } =
      enrollmentInfo;
    if ((transferIn === true || isSelfReferred === true) && !notReferred) {
      if (
        !facilityId ||
        typeof facilityId !== 'string' ||
        facilityId.trim() === ''
      ) {
        throw new Error(
          'facilityId is required when transferIn=true or isSelfReferred=true (optional only if notReferred=true)',
        );
      }
    }
  }
}
