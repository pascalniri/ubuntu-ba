import { EnrollmentType, VisitType } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreatePatientEnrollmentDto {
  @ApiProperty({
    description: 'Enrollment information',
    type: Object,
    example: {
      enrollmentType: EnrollmentType.New,
      transferIn: true,
      facilityId: '123',
      registrationYear: '2025',
      primaryDiagnosis: 'Diagnosis',
      diagnosisDate: '2025-06-16',
      diagnosisStage: 'Stage 1',
      secondaryDiagnoses: ['Diagnosis 1', 'Diagnosis 2'],
      ecogScale: 5,
    },
  })
  enrollmentInfo: {
    enrollmentType: EnrollmentType;
    transferIn: boolean;
    isSelfReferred?: boolean; // optional; defaults false
    notReferred?: boolean; // optional; explicit none of the above
    // Facility is optional when notReferred = true
    facilityId?: string;
    registrationYear: string;
    primaryDiagnosis: string;
    diagnosisDate: Date;
    diagnosisStage: string;
    secondaryDiagnoses: string[];
    ecogScale: number;
  };
  @ApiProperty({
    description: 'Visit information',
    type: Object,
    example: {
      visit_type: VisitType.OPD,
      next_follow_up_date: '2025-06-16',
      notes: 'Notes',
      visit_sequence_id: 1,
    },
  })
  visitInfo: {
    visit_type: VisitType;
    next_follow_up_date: Date;
    notes: string;
    visit_sequence_id: number;
  };
}
