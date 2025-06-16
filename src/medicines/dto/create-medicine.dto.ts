import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMedicineDto {
  @ApiProperty({
    description: 'The name of the medicine',
    example: 'Amitriptyline',
  })
  @IsString()
  @IsNotEmpty()
  @IsString()
  @IsNotEmpty()
  name: string;
} 