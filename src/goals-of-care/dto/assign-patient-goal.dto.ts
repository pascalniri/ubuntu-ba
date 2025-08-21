import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class AssignPatientGoalDto {
  @ApiProperty({ description: 'Patient ID' })
  @IsString()
  patientId: string;

  @ApiProperty({
    description: 'Optional reason for changing goal',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;
}
