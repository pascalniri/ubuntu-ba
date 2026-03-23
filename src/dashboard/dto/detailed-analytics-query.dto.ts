import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class DetailedAnalyticsQueryDto {
  @ApiPropertyOptional({
    description:
      'Year filter. Supports numeric year (2026) or date-like values (2026-03-01).',
    example: '2026',
  })
  @IsOptional()
  @IsString()
  year?: string;

  @ApiPropertyOptional({
    description: 'Optional month filter for single-month view (Jan..Dec)',
    example: 'Mar',
  })
  @IsOptional()
  @IsString()
  month?: string;
}
