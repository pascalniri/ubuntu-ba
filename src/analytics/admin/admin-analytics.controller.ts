import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AdminAnalyticsService } from './admin-analytics.service';
import { AdminAnalyticsStatsDto } from './dto/admin-analytics-stats.dto';

@ApiTags('Admin Analytics')
@Controller('/v1/analytics/admin')
export class AdminAnalyticsController {
  constructor(private readonly adminAnalyticsService: AdminAnalyticsService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get admin analytics dashboard stats' })
  @ApiResponse({
    status: 200,
    description: 'Stats for admin dashboard analytics',
    type: AdminAnalyticsStatsDto,
  })
  async getStats(): Promise<AdminAnalyticsStatsDto> {
    return this.adminAnalyticsService.getStats();
  }
}
