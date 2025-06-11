import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateFacilityDto {
  @ApiProperty({ description: 'Name of the facility' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string;

  @ApiProperty({ description: 'Unique code for the facility' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  code: string;

  @ApiProperty({
    description: 'Type of the facility (e.g., Hospital, Health Center)',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ description: 'Province where the facility is located' })
  @IsString()
  @IsNotEmpty()
  province: string;
}
