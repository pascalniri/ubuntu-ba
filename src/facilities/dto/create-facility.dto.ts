import { IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateFacilityDto {
  @ApiProperty({
    description: 'Name of the facility',
    example: 'Kigali Central Hospital',
    minLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string;

  @ApiProperty({
    description: 'Unique code for the facility',
    example: 'KCH001',
    minLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  code: string;

  @ApiProperty({
    description: 'Type of the facility (e.g., Hospital, Health Center)',
    example: 'Hospital',
    enum: ['Hospital', 'Health Center', 'Clinic', 'Medical Center'],
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Province where the facility is located',
    example: 'Kigali',
  })
  @IsString()
  @IsOptional()
  province?: string | null;

  @ApiPropertyOptional({
    description: 'District where the facility is located',
    example: 'Gasabo',
  })
  @IsString()
  @IsOptional()
  district?: string | null;

  @ApiPropertyOptional({
    description: 'Sector where the facility is located',
    example: 'Ndera',
  })
  @IsString()
  @IsOptional()
  sector?: string | null;

  @ApiPropertyOptional({
    description: 'Cell where the facility is located',
    example: 'Kibenga',
  })
  @IsString()
  @IsOptional()
  cell?: string | null;

  @ApiPropertyOptional({
    description: 'Village where the facility is located',
    example: 'Nezerwa',
  })
  @IsString()
  @IsOptional()
  village?: string | null;

  @ApiPropertyOptional({
    description: 'Latitude coordinate',
    example: -1.954778,
  })
  @IsOptional()
  latitude?: number | null;

  @ApiPropertyOptional({
    description: 'Longitude coordinate',
    example: 30.168944,
  })
  @IsOptional()
  longitude?: number | null;
  @ApiPropertyOptional({
    description: 'ID of the supervising facility (optional)',
    example: 'prov-hosp-uuid',
  })
  @IsOptional()
  @IsUUID()
  supervisedByFacilityId?: string;
}
