
import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  private readonly startTime = Date.now();

  @Get('health')
  health() {
    const uptime = process.uptime();
    const uptimeFormatted = this.formatUptime(uptime);

    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: uptimeFormatted,
    };
  }

  @Get('/')
  root() {
    return 'Hello World!';
  }

  private formatUptime(uptime: number): string {
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);

    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }
}
