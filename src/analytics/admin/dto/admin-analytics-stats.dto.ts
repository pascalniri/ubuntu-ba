import { ApiProperty } from '@nestjs/swagger';

export class AdminAnalyticsStatsDto {
  @ApiProperty({ example: 18 })
  activePatients: number;

  @ApiProperty({ example: 3 })
  activePatientsChange: number;

  @ApiProperty({ example: 83 })
  painManagementCoverage: number;

  @ApiProperty({ example: 15 })
  painManagementCoverageChange: number;

  @ApiProperty({ example: 3 })
  healthFacilities: number;

  @ApiProperty({ example: 'Stable' })
  healthFacilitiesChange: string;

  @ApiProperty({ example: 6.2 })
  avgPainScore: number;

  @ApiProperty({ example: -1.3 })
  avgPainScoreChange: number;
}
