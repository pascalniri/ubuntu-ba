import { IsString, IsInt, Min, Max, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePainSeverityDto {
  @ApiProperty({
    description: 'The unique code for the pain severity level',
    example: 'PS-1',
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({
    description: 'The name of the pain severity level',
    example: 'Mild Pain',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'The minimum value for this pain severity level',
    example: 1,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  min_value: number;

  @ApiProperty({
    description: 'The maximum value for this pain severity level',
    example: 3,
    maximum: 10,
  })
  @IsInt()
  @Max(10)
  max_value: number;

  @ApiProperty({
    description: 'Detailed description of the pain severity level',
    example: 'Mild pain that does not interfere with daily activities',
  })
  @IsString()
  @IsNotEmpty()
  description: string;
} 