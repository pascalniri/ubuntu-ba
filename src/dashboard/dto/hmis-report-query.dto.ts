import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class HmisReportQueryDto {
  @ApiPropertyOptional({
    description:
      'Reporting year. Supports numeric year or date-like values such as 2026-03-01.',
    example: '2026',
  })
  @IsOptional()
  @IsString()
  year?: string;

  @ApiPropertyOptional({
    description:
      'Reporting month. Supports short month names (Mar), full month names (March), numeric month (3), or date-like values.',
    example: 'March',
  })
  @IsOptional()
  @IsString()
  month?: string;
}
