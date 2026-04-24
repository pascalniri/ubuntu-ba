import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { DashboardStatsDto } from './dto/dashboard-stats.dto';
import { DashboardService } from './dashboard.service';
import { Query } from '@nestjs/common';
import { LostToFollowUpPatientDto } from './dto/lost-to-follow-up.dto';
import { LostToFollowUpQueryDto } from './dto/lost-to-follow-up-query.dto';
import { DeceasedPatientDto } from './dto/deceased-patient.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DetailedAnalyticsQueryDto } from './dto/detailed-analytics-query.dto';
import { DetailedAnalyticsResponseDto } from './dto/detailed-analytics.dto';
import { HmisReportQueryDto } from './dto/hmis-report-query.dto';
import { HmisReportResponseDto } from './dto/hmis-report.dto';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('admin')
  @ApiOkResponse({
    type: DashboardStatsDto,
    description: 'Dashboard statistics',
  })
  getAdminDashboard(): Promise<DashboardStatsDto> {
    return this.dashboardService.getAdminDashboard();
  }

  @Get('data-manager')
  @ApiOkResponse({
    type: DashboardStatsDto,
    description: 'Facility-scoped dashboard statistics for data managers',
  })
  getDataManagerDashboard(@Request() req): Promise<DashboardStatsDto> {
    return this.dashboardService.getDataManagerDashboard(req.user);
  }

  @Get('lost-to-follow-up')
  @ApiOperation({
    summary: 'Get lost to follow up patients',
    description:
      'Returns lost to follow up patients. Admins see all, others see only their facility.',
  })
  @ApiOkResponse({
    type: [LostToFollowUpPatientDto],
    description: 'List of lost to follow up patients',
  })
  async getLostToFollowUp(
    @Query() query: LostToFollowUpQueryDto,
    @Request() req,
  ): Promise<LostToFollowUpPatientDto[]> {
    const user = req.user;
    return this.dashboardService.getLostToFollowUpPatients(query, user);
  }

  @Get('facility-patient-overview')
  @ApiOperation({ summary: 'Facility patient overview analytics' })
  async getFacilityPatientOverview(
    @Query('year') year: number,
    @Request() req,
  ) {
    return this.dashboardService.getFacilityPatientOverview(
      req.user,
      Number(year),
    );
  }

  @Get('deceased-patients')
  @ApiOperation({
    summary: 'Get deceased patients',
  })
  @ApiOkResponse({
    type: [DeceasedPatientDto],
  })
  async getDeceasedPatients(@Request() req): Promise<DeceasedPatientDto[]> {
    return this.dashboardService.getDeceasedPatients(req.user);
  }

  @Get('admin-overview-analytics')
  @ApiOperation({
    summary: 'Admin overview analytics',
  })
  getAdminOverviewAnalytics(@Request() req) {
    return this.dashboardService.getAdminOverviewAnalytics();
  }

  @Get('detailed-analytics')
  @ApiOperation({
    summary:
      'Detailed analytics dataset for overview, NCD, strategic, clinical, and geospatial charts',
  })
  @ApiOkResponse({
    type: DetailedAnalyticsResponseDto,
    description: 'Aggregated and chart-ready analytics payload',
  })
  getDetailedAnalytics(
    @Query() query: DetailedAnalyticsQueryDto,
    @Request() req,
  ): Promise<DetailedAnalyticsResponseDto> {
    return this.dashboardService.getDetailedAnalytics(query, req.user);
  }

  @Get('follow-up-status')
  @ApiOperation({
    summary: 'Get late and lost to follow-up patients',
    description:
      'Returns patients who are late to follow-up (1 day–6 months) and lost to follow-up (>6 months). Scope depends on user role.',
  })
  @ApiOkResponse({
    description: 'Late and lost-to-follow-up patients grouped',
  })
  async getFollowUpStatusPatients(
    @Query() query: LostToFollowUpQueryDto,
    @Request() req,
  ) {
    return this.dashboardService.getFollowUpStatusPatients(query, req.user);
  }

  @Get('hmis-report')
  @ApiOperation({
    summary: 'Facility HMIS palliative care report',
    description:
      'Returns the HMIS report rows needed by the frontend report table for the authenticated facility user.',
  })
  @ApiOkResponse({
    type: HmisReportResponseDto,
    description: 'HMIS report payload with metadata and table rows.',
  })
  getHmisReport(
    @Query() query: HmisReportQueryDto,
    @Request() req,
  ): Promise<HmisReportResponseDto> {
    return this.dashboardService.getHmisReport(query, req.user);
  }
}
