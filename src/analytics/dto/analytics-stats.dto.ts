import { ApiProperty } from '@nestjs/swagger';

export class StatsCountChangeDto {
  @ApiProperty({ example: 42 })
  count: number;

  @ApiProperty({ example: 5 })
  change: number;
}

export class AnalyticsStatsDto {
  @ApiProperty({ type: StatsCountChangeDto })
  palliativeCarePatients: StatsCountChangeDto;

  @ApiProperty({ type: StatsCountChangeDto })
  lateFollowups: StatsCountChangeDto;

  @ApiProperty({ type: StatsCountChangeDto })
  facilityStaff: StatsCountChangeDto;

  @ApiProperty({ type: StatsCountChangeDto })
  communityHealthReps: StatsCountChangeDto;
}
