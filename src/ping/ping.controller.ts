import { Controller, Get } from '@nestjs/common';

@Controller('ping')
export class PingController {
  private readonly startTime = Date.now();

  @Get()
  ping() {
    const uptime = process.uptime();
    const uptimeFormatted = this.formatUptime(uptime);
    
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: uptimeFormatted,
      version: process.env.npm_package_version || '0.0.1'
    };
  }

  private formatUptime(uptime: number): string {
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);

    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }
}
