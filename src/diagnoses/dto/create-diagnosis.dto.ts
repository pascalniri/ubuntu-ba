import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NcdCategory } from '@prisma/client';
import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateDiagnosisDto {
  @ApiProperty({
    description: 'The unique code for the diagnosis',
    example: 'A09',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  code: string;

  @ApiProperty({
    description: 'The label/name of the diagnosis',
    example: 'Infectious gastroenteritis and colitis, unspecified',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  label: string;

  @ApiPropertyOptional({
    description:
      'Structured NCD category used by analytics. Use NOT_APPLICABLE for non-NCD or contagious diagnoses.',
    enum: NcdCategory,
    example: NcdCategory.CARDIOVASCULAR,
  })
  @IsOptional()
  @IsEnum(NcdCategory)
  ncdCategory?: NcdCategory;

  @ApiPropertyOptional({
    description:
      'Legacy compatibility flag for oncology workflows. If ncdCategory is CANCER this is forced true.',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  isCancer?: boolean;
}
