import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTerminalSymptomDto {
  @ApiProperty({
    description: 'The name of the terminal symptom',
    example: 'Severe Pain',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
} 