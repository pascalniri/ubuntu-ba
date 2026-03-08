import { ApiProperty } from '@nestjs/swagger';

export class DeceasedPatientDto {
  @ApiProperty({ example: 'UH-123456' })
  ubuntuHealthId: string;

  @ApiProperty({ example: 'EMR-987654' })
  emrPatientId: string;

  @ApiProperty({ example: 'P001' })
  id: string;

  @ApiProperty({ example: 'Jean Uwimana' })
  name: string;

  @ApiProperty({ example: 65 })
  age: number;

  @ApiProperty({ example: 'Male' })
  gender: string;

  @ApiProperty({ example: 'Kigali' })
  region: string;

  @ApiProperty({ example: '2026-02-15' })
  dateOfDeath: string;

  @ApiProperty({ example: 'Home' })
  placeOfDeath: string;

  @ApiProperty({ example: 'Cancer' })
  causeOfDeath: string;
}
