import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LookupsService } from './lookups.service';
import { CountryDto } from './dto/country.dto';
import { RoleDto } from './dto/role.dto';
import { FacilityDto } from './dto/facility.dto';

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
    return this.lookupsService.getCountries();
  }
  
  @Get('roles')
  @ApiOperation({ summary: 'Get list of all roles' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of roles with their descriptions',
    type: [RoleDto],
  })
  getRoles(): RoleDto[] {
    return this.lookupsService.getRoles();
  }
  
  @Get('facilities')
  @ApiOperation({ summary: 'Get list of all facilities' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of facilities with their details',
    type: [FacilityDto],
  })
  async getFacilities(): Promise<FacilityDto[]> {
    return this.lookupsService.getFacilities();
  }
} 