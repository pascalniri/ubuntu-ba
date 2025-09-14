import { IsEnum, IsOptional, IsString, IsInt, IsDate } from 'class-validator';
import { VisitType } from '@prisma/client';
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
    description: 'Next follow up date',
    example: '2025-01-01',
  })
  @IsOptional()
  @IsDate()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return new Date(value + 'T00:00:00.000Z');
    }
    return value;
  })
  next_follow_up_date?: Date;

  @ApiProperty({
    description: 'Notes',
    example: 'Notes',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Visit sequence ID',
    example: 1,
  })
  @IsInt()
  visit_sequence_id: number;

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
