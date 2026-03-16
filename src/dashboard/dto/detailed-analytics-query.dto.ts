import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class DetailedAnalyticsQueryDto {
  @ApiPropertyOptional({
    description: 'Year to aggregate monthly analytics for',
    example: 2026,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({
    description: 'Optional month filter for single-month view (Jan..Dec)',
    example: 'Mar',
  })
  @IsOptional()
  @IsString()
  month?: string;
}

