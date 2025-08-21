import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';
import { CreateVisitDto } from './create-visit.dto';
import { UpdatePatientDto } from './update-patient.dto';
import { CreatePatientEnrollmentDto } from './create-patient-enrollment.dto';
import { CreatePalliativeCareDto } from './create-palliative-care.dto';

export class CreateFollowUpDto {
  @ApiProperty({
    description: 'Visit details for the follow-up',
    type: CreateVisitDto,
  })
  @IsNotEmpty()
  visit_details: CreateVisitDto;

  @ApiProperty({
    description: 'Optional patient information updates',
    type: UpdatePatientDto,
    required: false,
  })
  @IsOptional()
  patient_info_update?: UpdatePatientDto;

  @ApiProperty({
    description: 'Optional enrollment information updates',
    type: CreatePatientEnrollmentDto,
    required: false,
  })
  @IsOptional()
  enrollment_info_update?: CreatePatientEnrollmentDto;

  @ApiProperty({
    description: 'Optional palliative care information updates',
    type: CreatePalliativeCareDto,
    required: false,
  })
  @IsOptional()
  palliative_care_info_update?: CreatePalliativeCareDto;
}
