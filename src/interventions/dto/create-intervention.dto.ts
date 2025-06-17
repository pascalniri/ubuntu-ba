import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateInterventionDto {
  @ApiProperty({
    description: 'The name of the intervention',
    example: 'Pain Management',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'The category of the intervention',
    example: 'Physical',
  })
  @IsNotEmpty()
  @IsString()
  category: string;

  @ApiProperty({
    description: 'The description of the intervention',
    example: 'Management of pain through medication and non-pharmacological methods',
  })
  @IsNotEmpty()
  @IsString()
  description: string;
} 