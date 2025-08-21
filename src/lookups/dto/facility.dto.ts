import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class FacilityDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  code: string;

  @ApiProperty()
  type: string;

  @ApiPropertyOptional()
  latitude?: number | null;

  @ApiPropertyOptional()
  longitude?: number | null;

  @ApiPropertyOptional()
  province?: string | null;

  @ApiPropertyOptional()
  district?: string | null;

  @ApiPropertyOptional()
  sector?: string | null;

  @ApiPropertyOptional()
  cell?: string | null;

  @ApiPropertyOptional()
  village?: string | null;
}
