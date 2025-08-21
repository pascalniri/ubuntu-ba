import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTransportationModeDto {
  @ApiProperty({
    description: 'The name of the transportation mode',
    example: 'Bicycle',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}
