import { ApiProperty } from '@nestjs/swagger';

export class VillageDto {
  @ApiProperty({
    description: 'The name of the village',
    example: 'Kacyiru',
  })
  name: string;
}
