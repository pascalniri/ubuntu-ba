import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  IsNumber,
  MaxLength,
} from 'class-validator';

export class CreateSafariScaleOptionDto {
  @ApiProperty({
    description: 'Unique number identifier key',
    example: '1',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  id: number;

  @ApiProperty({
    description: 'Unique animal identifier key',
    example: 'giraffe',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  animalId: string;

  @ApiProperty({
    description: 'Display name of the safari scale option',
    example: 'Giraffe Suffering: Distance',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    description: 'Description of the safari scale option',
    example:
      "Setting unrealistic expectations without considering local resources. Expresses skepticism about the local team's skills and expertise.",
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Management tips for this safari scale type',
    example:
      "Humbly engage in confident discussions without surpassing the family's Ego.",
  })
  @IsString()
  @IsNotEmpty()
  managementTips: string;

  @ApiProperty({
    description: 'Emoji icon for the animal',
    example: '🦒',
    maxLength: 10,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  icon: string;

  @ApiPropertyOptional({
    description: 'Whether this option is active/available for selection',
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Display order for sorting',
    default: 0,
  })
  @IsNumber()
  @IsOptional()
  sortOrder?: number;
}

export class UpdateSafariScaleOptionDto extends PartialType(
  CreateSafariScaleOptionDto,
) {}

export class SafariScaleOptionResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the safari scale option',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Unique animal identifier key',
    example: 'giraffe',
  })
  animalId: string;

  @ApiProperty({
    description: 'Display name of the safari scale option',
    example: 'Giraffe Suffering: Distance',
  })
  name: string;

  @ApiProperty({
    description: 'Description of the safari scale option',
  })
  description: string;

  @ApiProperty({
    description: 'Management tips for this safari scale type',
  })
  managementTips: string;

  @ApiProperty({
    description: 'Emoji icon for the animal',
    example: '🦒',
  })
  icon: string;

  @ApiProperty({
    description: 'Whether this option is active/available for selection',
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Display order for sorting',
  })
  sortOrder: number;

  @ApiProperty({
    description: 'Timestamp when the record was created',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the record was last updated',
  })
  updatedAt: Date;
}

export class SafariScaleListResponseDto {
  @ApiProperty({
    description: 'List of safari scale options',
    type: [SafariScaleOptionResponseDto],
  })
  data: SafariScaleOptionResponseDto[];

  @ApiProperty({
    description: 'Total count of safari scale options',
    example: 12,
  })
  total: number;
}
