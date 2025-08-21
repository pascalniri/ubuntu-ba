import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFrequencyDto {
  @ApiProperty({
    description: 'The unique code for the frequency',
    example: 'ONCE_DAILY',
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({
    description: 'The unique name for the frequency',
    example: 'Once Daily',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'A description of the frequency',
    example: 'Take once per day',
  })
  @IsString()
  @IsNotEmpty()
  description: string;
}
