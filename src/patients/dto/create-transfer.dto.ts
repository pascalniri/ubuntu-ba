import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateTransferDto {
  @ApiProperty()
  @IsString()
  toFacilityId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  transferDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  transferTime?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  transferNotes?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  transferReason?: string;

  @ApiProperty({ enum: ['ROUTINE', 'URGENT', 'EMERGENCY'], default: 'ROUTINE' })
  @IsEnum(['ROUTINE', 'URGENT', 'EMERGENCY'] as any)
  urgencyLevel: 'ROUTINE' | 'URGENT' | 'EMERGENCY' = 'ROUTINE';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  contactPhone?: string;
}
