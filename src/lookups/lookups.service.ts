import { Injectable } from '@nestjs/common';
import * as countryData from 'country-data';
import { CountryDto } from './dto/country.dto';
import { RoleDto } from './dto/role.dto';
import { ROLES } from './constants/roles.constants';
import { FACILITIES } from './constants/facilities.constants';
import { FacilityDto } from './dto/facility.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LookupsService {
  constructor(private prisma: PrismaService) {}

  getCountries(): CountryDto[] {
    const countries = countryData.countries.all;

    return countries
      .map((country, index) => {
        // Skip countries without required data
        if (
          !country.alpha2 ||
          !country.alpha3 ||
          !country.countryCallingCodes?.length
        ) {
          return null;
        }

        return {
          id: index + 1,
          name: country.name,
          code: country.alpha3,
          dial_code: country.countryCallingCodes[0],
          flag_url: `https://flagsapi.com/${country.alpha2}/flat/64.png`,
        };
      })
      .filter((country): country is CountryDto => country !== null)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  getRoles(): RoleDto[] {
    return ROLES;
  }

  async getFacilities(): Promise<FacilityDto[]> {
    const facilities = await this.prisma.facility.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        type: true,
        province: true,
      },
    });
    return facilities;
  }
}
