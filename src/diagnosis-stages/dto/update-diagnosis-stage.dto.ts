import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateDiagnosisStageDto {
  @ApiProperty({
    description: 'The name of the diagnosis stage',
    example: 'Stage I',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}
