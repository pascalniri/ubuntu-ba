import { ApiProperty } from '@nestjs/swagger';

export class FacilityDto {
  @ApiProperty({ description: 'Unique identifier for the facility' })
  id: string;

  @ApiProperty({ description: 'Name of the facility' })
  name: string;

  @ApiProperty({ description: 'Unique code for the facility' })
  code: string;

  @ApiProperty({ description: 'Type of the facility' })
  type: string;

  @ApiProperty({ description: 'Province where the facility is located' })
  province: string;
} 