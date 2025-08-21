import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AnalyticsStatsDto } from './dto/analytics-stats.dto';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@Controller('/v1/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get analytics dashboard stats' })
  @ApiResponse({
    status: 200,
    description: 'Stats for dashboard analytics',
    type: AnalyticsStatsDto,
  })
  async getStats(): Promise<AnalyticsStatsDto> {
    return this.analyticsService.getStats();
  }
}
