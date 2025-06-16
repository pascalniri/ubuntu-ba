import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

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
} 