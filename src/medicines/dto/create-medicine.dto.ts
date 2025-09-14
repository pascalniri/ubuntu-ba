import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMedicineDto {
  @ApiProperty({
    description: 'The name of the medicine',
    example: 'Amitriptyline',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Optional description of the medicine',
    example: 'Used for neuropathic pain management.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Optional single Goal of Care (deprecated, use goalIds).',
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
