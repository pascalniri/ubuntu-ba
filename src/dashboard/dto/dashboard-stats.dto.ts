import { ApiProperty } from '@nestjs/swagger';

class StatChangeDto {
  @ApiProperty({ example: 123 })
  count: number;

  @ApiProperty({ example: 5 })
  change: number;
}

export class DashboardStatsDto {
  @ApiProperty({ type: StatChangeDto })
  palliativeCarePatients: StatChangeDto;

  @ApiProperty({ type: StatChangeDto })
  lateFollowUps: StatChangeDto;

  @ApiProperty({ type: StatChangeDto })
  facilityStaff: StatChangeDto;

  @ApiProperty({ type: StatChangeDto })
  communityHealthReps: StatChangeDto;
}
