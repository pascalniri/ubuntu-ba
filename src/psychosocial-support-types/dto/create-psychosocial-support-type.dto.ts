import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePsychosocialSupportTypeDto {
  @ApiProperty({
    description: 'The name of the psychosocial support type',
    example: 'Individual Counseling',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
} 