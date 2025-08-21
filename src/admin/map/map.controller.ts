import { Controller, Get } from '@nestjs/common';
import { MapService } from './map.service';
import { ApiTags, ApiOperation, ApiOkResponse } from '@nestjs/swagger';

@ApiTags('Admin Map')
@Controller('v1/admin/map')
export class MapController {
  constructor(private readonly mapService: MapService) {}

  @Get()
  @ApiOperation({
    summary: 'Get map data for admin dashboard',
    description: 'Returns province and facility statistics for the map view.',
  })
  @ApiOkResponse({ description: 'Map data with provinces and facilities.' })
  async getMapData() {
    return this.mapService.getMapData();
  }
}
