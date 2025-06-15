import { ApiProperty } from '@nestjs/swagger';

export class SectorDto {
  @ApiProperty({
    description: 'The name of the sector',
    example: 'Kacyiru',
  })
  name: string;
} 