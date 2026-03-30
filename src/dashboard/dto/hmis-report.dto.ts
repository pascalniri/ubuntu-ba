import { ApiProperty } from '@nestjs/swagger';

class HmisSexSplitDto {
  @ApiProperty({ example: 3 })
  female: number;

  @ApiProperty({ example: 2 })
  male: number;
}

class HmisIndicatorRowDto {
  @ApiProperty({
    example:
      'Total Patients in palliative care at the beginning of the month (old cases)',
  })
  indicator: string;

  @ApiProperty({ example: 'totalPatientsBeginning' })
  key: string;

  @ApiProperty({ type: HmisSexSplitDto })
  under20: HmisSexSplitDto;

  @ApiProperty({ type: HmisSexSplitDto })
  over20: HmisSexSplitDto;
}

class HmisFacilityDto {
  @ApiProperty({ example: 'facility-uuid' })
  id: string;

  @ApiProperty({ example: 'Kigali University Teaching Hospital' })
  name: string;

  @ApiProperty({ example: 'Hospital', nullable: true })
  type: string | null;

  @ApiProperty({ example: 'Kigali', nullable: true })
  province: string | null;

  @ApiProperty({ example: 'Gasabo', nullable: true })
  district: string | null;
}

class HmisReportingPeriodDto {
  @ApiProperty({ example: 2026 })
  year: number;

  @ApiProperty({ example: 'March' })
  month: string;

  @ApiProperty({ example: 2 })
  monthIndex: number;

  @ApiProperty({ example: '2026-03-01T00:00:00.000Z' })
  startDate: string;

  @ApiProperty({ example: '2026-03-31T23:59:59.999Z' })
  endDate: string;
}

class HmisTotalsDto {
  @ApiProperty({ example: 12 })
  under20Female: number;

  @ApiProperty({ example: 9 })
  under20Male: number;

  @ApiProperty({ example: 37 })
  over20Female: number;

  @ApiProperty({ example: 29 })
  over20Male: number;

  @ApiProperty({ example: 87 })
  grandTotal: number;
}

export class HmisReportResponseDto {
  @ApiProperty({ type: HmisFacilityDto })
  facility: HmisFacilityDto;

  @ApiProperty({ type: HmisReportingPeriodDto })
  reportingPeriod: HmisReportingPeriodDto;

  @ApiProperty({ example: '2026-03-27T09:00:00.000Z' })
  generatedAt: string;

  @ApiProperty({ type: [HmisIndicatorRowDto] })
  rows: HmisIndicatorRowDto[];

  @ApiProperty({ type: HmisTotalsDto })
  totals: HmisTotalsDto;
}
