import { ApiProperty } from '@nestjs/swagger';

export class LostToFollowUpPatientDto {
  @ApiProperty({ example: 'UH-123456' })
  ubuntuHealthId: string;

  @ApiProperty({ example: 'EMR-987654' })
  emrPatientId: string;
  @ApiProperty({ example: 'P001' })
  id: string;

  @ApiProperty({ example: 'Jean Uwimana' })
  name: string;

  @ApiProperty({ example: 45 })
  age: number;

  @ApiProperty({ example: 'Male', enum: ['Male', 'Female'] })
  gender: string;

  @ApiProperty({ example: 'Kigali' })
  region: string;

  @ApiProperty({ example: '2025-06-10' })
  lastVisit: string;

  @ApiProperty({ example: 48 })
  daysLate: number;

  @ApiProperty({ example: '+250788123456' })
  phone: string;

  @ApiProperty({ example: 'Palliative Care' })
  program: string;
}
