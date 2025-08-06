import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class LostToFollowUpQueryDto {
  @ApiPropertyOptional({ description: 'Filter by region', example: 'Kigali' })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({ description: 'Search by name or ID', example: 'Jean' })
  @IsOptional()
  @IsString()
  search?: string;
}
