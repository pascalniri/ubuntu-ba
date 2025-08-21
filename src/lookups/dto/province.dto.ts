import { ApiProperty } from '@nestjs/swagger';

export class ProvinceDto {
  @ApiProperty({
    description: 'The name of the province',
    example: 'Kigali',
  })
  name: string;
}
