import { IsEnum, IsOptional, IsString, IsInt, IsDate } from 'class-validator';
import { VisitType, VisitStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateVisitDto {
  @ApiProperty({
    description: 'Type of the visit',
    enum: VisitType,
    example: VisitType.OPD,
  })
  @IsEnum(VisitType)
  visit_type: VisitType;

  @ApiProperty({
    description: 'Status of the visit',
    enum: VisitStatus,
    default: VisitStatus.SCHEDULED,
  })
  @IsOptional()
  @IsEnum(VisitStatus)
  status?: VisitStatus;

  @ApiProperty({
    description: 'Scheduled date of the visit',
    example: '2025-01-01',
  })
  @IsDate()
  @Transform(({ value }) => {
    if (!value || value === '') return null;
    if (typeof value === 'string') {
      // If it's already a full ISO string, just parse it
      if (value.includes('T')) return new Date(value);
      // Otherwise append the time portion for a consistent date-only parse
      return new Date(value + 'T00:00:00.000Z');
    }
    return value;
  })
  visit_date?: Date;

  @ApiProperty({
    description: 'Next follow up date',
    example: '2025-01-01',
  })
  @IsOptional()
  @IsDate()
  @Transform(({ value }) => {
    if (!value || value === '') return null;
    if (typeof value === 'string') {
      // If it's already a full ISO string, just parse it
      if (value.includes('T')) return new Date(value);
      // Otherwise append the time portion for a consistent date-only parse
      return new Date(value + 'T00:00:00.000Z');
    }
    return value;
  })
  next_follow_up_date?: Date;

  @ApiProperty({
    description: 'Notes/Plan for the NEXT visit',
    example: 'Check morphine reaction',
  })
  @IsOptional()
  @IsString()
  next_follow_up_notes?: string;

  @ApiProperty({
    description: 'Notes (Reason for Visit)',
    example: 'Routine check-up',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Encounter summary (Results)',
    example: 'Patient reported lower pain levels...',
  })
  @IsOptional()
  @IsString()
  visit_summary?: string;

  @ApiProperty({
    description: 'Visit sequence ID',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsInt()
  visit_sequence_id?: number;

  @ApiProperty({ description: 'Reason for discharge', required: false })
  @IsOptional()
  @IsString()
  discharge_reason?: string;

  @ApiProperty({
    description: 'Care instructions at discharge',
    required: false,
  })
  @IsOptional()
  @IsString()
  discharge_care_instructions?: string;

  @ApiProperty({
    description: 'Follow-up location (OPD|IPD|Home|Other)',
    required: false,
  })
  @IsOptional()
  @IsString()
  discharge_follow_up_location?: string;

  @ApiProperty({
    description: 'Discharge date/time',
    required: false,
    example: '2025-09-08T10:30:00Z',
  })
  @IsOptional()
  @IsDate()
  @Transform(({ value }) =>
    typeof value === 'string' ? new Date(value) : value,
  )
  discharge_datetime?: Date;
}
