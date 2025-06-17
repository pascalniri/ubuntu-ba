import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSymptomDto {
  @ApiProperty({
    description: 'The name of the symptom',
    example: 'Fever',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
} 