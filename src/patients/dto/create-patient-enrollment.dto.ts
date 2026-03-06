import { EnrollmentType, VisitType, HIVStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

export interface EnrollmentInfo {
  enrollmentType: EnrollmentType;
  transferIn: boolean;
  isSelfReferred?: boolean;
  notReferred?: boolean;
  facilityId?: string;
  registrationYear: string;
  primaryDiagnosis: string;
  diagnosisDate: Date;
  diagnosisStage: string;
  secondaryDiagnoses: string[];
  ecogScale: number;
  ppsScale?: number;
}

export class CreatePatientEnrollmentDto {
  @ApiProperty({ type: Object })
  enrollmentInfo: EnrollmentInfo;

  @ApiProperty({
    description: 'HIV status',
    enum: HIVStatus,
    example: HIVStatus.Positive,
  })
  @IsEnum(HIVStatus)
  @IsOptional()
  hivStatus?: HIVStatus;

  static validateFacilityId(enrollmentInfo: EnrollmentInfo) {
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
