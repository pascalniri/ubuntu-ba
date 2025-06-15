import { ApiProperty } from '@nestjs/swagger';

export class DistrictDto {
  @ApiProperty({
    description: 'The name of the district',
    example: 'Gasabo',
  })
  name: string;
} 