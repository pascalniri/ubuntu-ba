import { PartialType } from '@nestjs/mapped-types';
import { CreatePatientDto } from './create-patient.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreatePatientEnrollmentDto } from './create-patient-enrollment.dto';
import { CreatePalliativeCareDto } from './create-palliative-care.dto';
import { UpdateVisitDto } from './update-visit.dto';

class VisitInfoUpdateDto extends PartialType(UpdateVisitDto) {
  @ApiPropertyOptional({
    description:
      'Optional visit id to update. If omitted, the latest patient visit is updated.',
    example: 'visit-uuid',
  })
  @IsOptional()
  @IsString()
  visitId?: string;
}

export class UpdatePatientDto extends PartialType(CreatePatientDto) {
  @ApiPropertyOptional({
    description:
      'Optional enrollment upsert payload (same structure as create enrollment endpoint).',
    type: CreatePatientEnrollmentDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePatientEnrollmentDto)
  enrollment_info_update?: CreatePatientEnrollmentDto;

  @ApiPropertyOptional({
    description:
      'Optional palliative care upsert payload (can include visitInfo).',
    type: CreatePalliativeCareDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePalliativeCareDto)
  palliative_care_info_update?: CreatePalliativeCareDto;

  @ApiPropertyOptional({
    description:
      'Optional visit update payload. If visitId is omitted, latest visit is targeted.',
    type: VisitInfoUpdateDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => VisitInfoUpdateDto)
  visit_info_update?: VisitInfoUpdateDto;
}
