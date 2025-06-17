import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSupportProviderDto {
  @ApiProperty({
    description: 'The name of the support provider',
    example: 'Family Member',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
} 