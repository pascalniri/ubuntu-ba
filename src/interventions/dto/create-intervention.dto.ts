import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateInterventionDto {
  @ApiProperty({
    description: 'The name of the intervention',
    example: 'Pain Management',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  // category removed in refactor

  @ApiProperty({
    description: 'The description of the intervention',
    example:
      'Management of pain through medication and non-pharmacological methods',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiPropertyOptional({
    description:
      'Optional single Goal of Care to attach. (Deprecated in favor of goalIds)',
  })
  @IsOptional()
  @IsUUID()
  goalId?: string;

  @ApiPropertyOptional({
    description: 'Optional list of Goal of Care IDs to attach (many-to-many)',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  goalIds?: string[];

  // status removed after refactor.
}
