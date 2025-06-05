import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LookupsService } from './lookups.service';
import { CountryDto } from './dto/country.dto';

@ApiTags('Lookups')
@Controller('v1/lookups')
export class LookupsController {
  constructor(private readonly lookupsService: LookupsService) {}

  @Get('countries')
  @ApiOperation({ summary: 'Get list of all countries' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of countries with their details',
    type: [CountryDto],
  })
  getCountries(): CountryDto[] {
    console.log('getCountries');
    return this.lookupsService.getCountries();
  }
} 