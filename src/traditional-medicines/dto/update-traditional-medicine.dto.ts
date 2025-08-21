import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTraditionalMedicineDto {
  @ApiProperty({
    description: 'The name of the traditional medicine type',
    example: 'Traditional Medicine Type 1',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}
