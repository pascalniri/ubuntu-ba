// import { ApiProperty } from '@nestjs/swagger';

// export class DeceasedPatientDto {
//   @ApiProperty({ example: 'UH-123456' })
//   ubuntuHealthId: string;

//   @ApiProperty({ example: 'EMR-987654' })
//   emrPatientId: string;

//   @ApiProperty({ example: 'P001' })
//   id: string;

//   @ApiProperty({ example: 'Jean Uwimana' })
//   name: string;

//   @ApiProperty({ example: 65 })
//   age: number;

//   @ApiProperty({ example: 'Male' })
//   gender: string;

//   @ApiProperty({ example: 'Kigali' })
//   region: string;

//   @ApiProperty({ example: '2026-02-15' })
//   dateOfDeath: string;

//   @ApiProperty({ example: 'Home' })
//   placeOfDeath: string;

//   @ApiProperty({ example: 'Cancer' })
//   causeOfDeath: string;
// }

import { ApiProperty } from '@nestjs/swagger';

export class DeceasedPatientDto {
  @ApiProperty({ example: 'patient-id' })
  id: string;

  @ApiProperty({ example: 'UH-123456' })
  ubuntuHealthId: string;

  @ApiProperty({ example: 'EMR-987654' })
  emrPatientId: string;

  @ApiProperty({ example: 'Jean Uwimana' })
  name: string;

  @ApiProperty({ example: 65, nullable: true })
  age: number | null;

  @ApiProperty({ example: 'Male', nullable: true })
  gender: string | null;

  @ApiProperty({ example: 'Farmer', nullable: true })
  occupation: string | null;

  @ApiProperty({ example: '+250788000000', nullable: true })
  phone: string | null;

  @ApiProperty({
    example: {
      province: 'Eastern',
      district: 'Kayonza',
      sector: 'Rwinkwavu',
      cell: 'Nyamirama',
      village: 'Kabare',
    },
  })
  location: {
    province: string | null;
    district: string | null;
    sector: string | null;
    cell: string | null;
    village: string | null;
  };

  @ApiProperty({ example: '2026-03-05', nullable: true })
  dateOfDeath: string | null;

  @ApiProperty({ example: 'Home', nullable: true })
  placeOfDeath: string | null;

  @ApiProperty({ example: 'Cancer', nullable: true })
  causeOfDeath: string | null;

  @ApiProperty({ example: '2026-03-06T10:12:00.000Z', nullable: true })
  recordedAt: string | null;

  @ApiProperty({ example: 'System Administrator', nullable: true })
  recordedBy: string | null;
}
