import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateFacilityDto {
  @ApiProperty({
    description: 'Name of the facility',
    example: 'Kigali Central Hospital',
    minLength: 3
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string;

  @ApiProperty({
    description: 'Unique code for the facility',
    example: 'KCH001',
    minLength: 3
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  code: string;

  @ApiProperty({
    description: 'Type of the facility (e.g., Hospital, Health Center)',
    example: 'Hospital',
    enum: ['Hospital', 'Health Center', 'Clinic', 'Medical Center']
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description: 'Province where the facility is located',
    example: 'Kigali'
  })
  @IsString()
  @IsNotEmpty()
  province: string;
}
