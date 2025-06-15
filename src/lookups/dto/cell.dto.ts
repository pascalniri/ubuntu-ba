import { ApiProperty } from '@nestjs/swagger';

export class CellDto {
  @ApiProperty({
    description: 'The name of the cell',
    example: 'Kacyiru',
  })
  name: string;
} 