import { Injectable, NotFoundException } from '@nestjs/common';
import * as countryData from 'country-data';
import { CountryDto } from './dto/country.dto';
import { RoleDto } from './dto/role.dto';
import { ROLES } from './constants/roles.constants';
import { FacilityDto } from './dto/facility.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ProvinceDto } from './dto/province.dto';
import { DistrictDto } from './dto/district.dto';
import { SectorDto } from './dto/sector.dto';
import { CellDto } from './dto/cell.dto';
import { VillageDto } from './dto/village.dto';
import { Provinces, Districts, Sectors, Cells, Villages } from 'rwanda';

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

  getProvinces(): ProvinceDto[] {
    const provinces = Provinces();
    return provinces.map((province, index) => ({
      // id: index + 1, // TODO: Add id if it's needed
      name: province,
    }));
  }

  getDistricts(): DistrictDto[] {
    const districts = Districts();
    return districts.map((district, index) => ({
      // id: index + 1, // TODO: Add id if it's needed
      name: district,
    }));
  }
  
  getProvinceDistricts(province: string): DistrictDto[] {
    try {
    const districts = Districts(province);
    return districts.map((district, index) => ({
      // id: index + 1, // TODO: Add id if it's needed
        name: district,
      }));
    } catch (error) {
      throw new NotFoundException('No districts found for this province');
    }
  }

  getSectors(): SectorDto[] {
    const sectors = Sectors();
    return sectors.map((sector, index) => ({
      // id: index + 1, // TODO: Add id if it's needed
      name: sector,
    }));
  }

  getProvinceDistrictSectors(province: string, district: string): SectorDto[] {

    try {
      const sectors = Sectors(province, district);
      return sectors.map((sector, index) => ({
        // id: index + 1, // TODO: Add id if it's needed
        name: sector,
      }));
      
    } catch (error) {
      throw new NotFoundException('No sectors found for this province and district');
    }
  }

  getCells(): CellDto[] {
    const cells = Cells();
    return cells.map((cell, index) => ({
      // id: index + 1, // TODO: Add id if it's needed
      name: cell,
    }));
  }
  
  getSectorCells(province: string, district: string, sector: string): CellDto[] {
    try {
      const cells = Cells(province, district, sector);
      return cells.map((cell, index) => ({
        // id: index + 1, // TODO: Add id if it's needed
        name: cell,
      }));
    } catch (error) {
      throw new NotFoundException('No cells found for this province, district and sector');
    }
  }

  getVillages(): VillageDto[] {
    const villages = Villages();
    return villages.map((village, index) => ({
      // id: index + 1, // TODO: Add id if it's needed
      name: village,
    }));
  }
  
  getCellVillages(province: string, district: string, sector: string, cell: string): VillageDto[] {
    try {
      const villages = Villages(province, district, sector, cell);
      return villages.map((village, index) => ({
        // id: index + 1, // TODO: Add id if it's needed
        name: village,
      }));
    } catch (error) { 
      throw new NotFoundException('No villages found for this province, district, sector and cell');
    }
  }
}
