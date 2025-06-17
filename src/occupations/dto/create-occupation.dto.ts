import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOccupationDto {
  @ApiProperty({
    description: 'The name of the occupation',
    example: 'Doctor',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
} 