import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  IsUUID,
  IsArray,
} from 'class-validator';

export class CreateTreatmentDto {
  @ApiProperty({
    example: 'Radiotherapy',
    description: 'Unique treatment name',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @ApiProperty({ required: false, description: 'Optional description' })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    description:
      'Optional single Goal of Care to associate (deprecated in favor of goalIds).',
  })
  @IsOptional()
  @IsUUID()
  goalId?: string;

  @ApiPropertyOptional({
    description:
      'Optional list of Goal of Care IDs for many-to-many association',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  goalIds?: string[];

  // status removed after refactor
}
