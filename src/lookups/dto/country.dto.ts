import { ApiProperty } from '@nestjs/swagger';

export class CountryDto {
  @ApiProperty({ description: 'Unique identifier for the country' })
  id: number;

  @ApiProperty({ description: 'Name of the country' })
  name: string;

  @ApiProperty({ description: 'ISO 3166-1 alpha-3 code' })
  code: string;

  @ApiProperty({ description: 'International dialing code' })
  dial_code: string;

  @ApiProperty({ description: 'URL to the country flag image' })
  flag_url: string;
} 