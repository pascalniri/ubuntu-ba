import { ApiProperty } from '@nestjs/swagger';

export class OutcomeItemDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  value: number;
}

export class OverviewAnalyticsDto {
  @ApiProperty()
  total: number;

  @ApiProperty()
  active: number;

  @ApiProperty()
  retentionRate: number;

  @ApiProperty({ type: [OutcomeItemDto] })
  outcomes: OutcomeItemDto[];

  @ApiProperty()
  painManagement: {
    percentage: number;
    morphineUsers: number;
    severePainPatients: number;
  };

  @ApiProperty()
  endOfLifeCare: {
    percentage: number;
    morphineDeaths: number;
    totalDeaths: number;
  };

  @ApiProperty()
  communityIntegration: {
    percentage: number;
    transferred: number;
  };
}

export class NcdCategoryDto {
  @ApiProperty()
  key: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  count: number;

  @ApiProperty()
  deaths: number;

  @ApiProperty()
  severePain: number;

  @ApiProperty()
  morphine: number;
}

export class NcdAnalyticsDto {
  @ApiProperty()
  total: number;

  @ApiProperty({ type: [NcdCategoryDto] })
  categories: NcdCategoryDto[];

  @ApiProperty({ type: [OutcomeItemDto] })
  cancerTypes: OutcomeItemDto[];

  @ApiProperty()
  ageGroups: {
    under20: number;
    twentyTo60: number;
    over60: number;
  };

  @ApiProperty()
  outcomes: {
    died: number;
    active: number;
    other: number;
  };

  @ApiProperty()
  painStats: {
    total: number;
    severe: number;
    morphine: number;
  };
}

export class MonthlyProgramDataDto {
  @ApiProperty()
  month: string;

  @ApiProperty()
  year: number;

  @ApiProperty()
  totalPatientsBeginning: {
    under20F: number;
    under20M: number;
    over20F: number;
    over20M: number;
  };

  @ApiProperty()
  newCasesFromCatchmentArea: number;

  @ApiProperty()
  newCasesOutsideCatchmentArea: number;

  @ApiProperty()
  patientsSeenFourTimes: number;

  @ApiProperty()
  lostToFollowUp: number;

  @ApiProperty()
  severePainPatients: number;

  @ApiProperty()
  severePainWithMorphine: number;

  @ApiProperty()
  totalDeaths: number;

  @ApiProperty()
  diedWithEndOfLifeCare: number;

  @ApiProperty()
  referredToOtherLevels: number;

  @ApiProperty()
  referredToCommunity: number;

  @ApiProperty()
  counterReferralsReceived: number;
}

export class ProgramSummaryDto {
  @ApiProperty()
  severePain: number;

  @ApiProperty()
  morphineUsers: number;

  @ApiProperty()
  deaths: number;

  @ApiProperty()
  endOfLifeCare: number;

  @ApiProperty()
  lostToFollowUp: number;

  @ApiProperty()
  patientsSeenFourTimes: number;

  @ApiProperty()
  referredToOtherLevels: number;

  @ApiProperty()
  referredToCommunity: number;

  @ApiProperty()
  counterReferralsReceived: number;
}

export class GeospatialPatientDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ nullable: true })
  latitude: number | null;

  @ApiProperty({ nullable: true })
  longitude: number | null;

  @ApiProperty()
  province: string;

  @ApiProperty()
  district: string;

  @ApiProperty()
  facility: string;

  @ApiProperty({ nullable: true })
  facilityLatitude: number | null;

  @ApiProperty({ nullable: true })
  facilityLongitude: number | null;

  @ApiProperty({ nullable: true })
  distanceKm: number | null;

  @ApiProperty({ nullable: true })
  travelTimeMinutes: number | null;

  @ApiProperty()
  modeOfTransport: string;

  @ApiProperty()
  outcome: string;

  @ApiProperty({ nullable: true })
  diagnosis: string | null;

  @ApiProperty({ nullable: true })
  age: number | null;

  @ApiProperty()
  hasExactCoordinates: boolean;
}

export class GeospatialFacilityDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  patientCount: number;

  @ApiProperty({ nullable: true })
  latitude: number | null;

  @ApiProperty({ nullable: true })
  longitude: number | null;

  @ApiProperty()
  province: string;
}

export class GeospatialAnalyticsDto {
  @ApiProperty({ type: [GeospatialPatientDto] })
  patients: GeospatialPatientDto[];

  @ApiProperty({ type: [GeospatialFacilityDto] })
  facilities: GeospatialFacilityDto[];

  @ApiProperty({ type: [OutcomeItemDto] })
  travelTimeDistribution: OutcomeItemDto[];

  @ApiProperty()
  summary: {
    totalPatients: number;
    withCoordinates: number;
    withTravelTime: number;
    averageTravelTimeMinutes: number;
    goodAccessPercentage: number;
  };
}

export class DetailedAnalyticsResponseDto {
  @ApiProperty({ type: OverviewAnalyticsDto })
  overview: OverviewAnalyticsDto;

  @ApiProperty({ type: NcdAnalyticsDto })
  ncd: NcdAnalyticsDto;

  @ApiProperty({ type: [MonthlyProgramDataDto] })
  monthlyProgramData: MonthlyProgramDataDto[];

  @ApiProperty()
  movement: {
    monthlyOPDVisits: OutcomeItemDto[];
    transitions: {
      name: string;
      value: number;
      trend?: string;
    }[];
    historicalTrends: {
      year: number;
      spring: number;
      summer: number;
      autumn: number;
      winter: number;
    }[];
    transportDistances: {
      mode: string;
      totalKm: number;
      avgKm: number;
      patientCount: number;
    }[];
  };

  @ApiProperty({ type: ProgramSummaryDto })
  programSummary: ProgramSummaryDto;

  @ApiProperty({ type: GeospatialAnalyticsDto })
  geospatial: GeospatialAnalyticsDto;
}

