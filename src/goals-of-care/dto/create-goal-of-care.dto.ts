import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateGoalOfCareDto {
  @ApiProperty({ example: 'Disease Control' })
  @IsString()
  name: string;

  @ApiProperty({
    required: false,
    example: 'Focus on slowing cancer progression.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean = true;
}
