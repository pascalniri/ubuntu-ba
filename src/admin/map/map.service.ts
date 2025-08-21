import { Injectable } from '@nestjs/common';
import { LookupsService } from '../../lookups/lookups.service';
import { PrismaService } from '../../prisma/prisma.service';
import { PROVINCE_COORDS } from './province-coords';

@Injectable()
export class MapService {
  constructor(
    private lookupsService: LookupsService,
    private prisma: PrismaService,
  ) {}

  async getMapData() {
    // Get all provinces
    const provincesList = this.lookupsService.getProvinces();
    // Get all facilities from DB (latitude/longitude are on Facility)
    const facilities = await this.prisma.facility.findMany({
      where: { deleted_at: null },
      select: {
        id: true,
        name: true,
        type: true,
        province: true,
        latitude: true,
        longitude: true,
        patients: {
          where: { deleted_at: null },
          select: { id: true, latitude: true, longitude: true },
        },
        users: {
          where: { deleted_at: null },
          select: { id: true, role: true },
        },
      },
    });

    // Get all patients from DB
    const patients = await this.prisma.patient.findMany({
      where: { deleted_at: null },
      select: {
        id: true,
        province: true,
        palliative_care: true,
        enrollment: true,
      },
    });

    // DEBUG: Log unique province values from facilities and patients
    const facilityProvinces = Array.from(
      new Set(facilities.map((f) => (f.province || '').trim())),
    );
    const patientProvinces = Array.from(
      new Set(patients.map((p) => (p.province || '').trim())),
    );

    // console.log('Facility provinces:', facilityProvinces);

    // console.log('Patient provinces:', patientProvinces);

    // Province name normalization map (all lowercase keys)
    const provinceNameMap: Record<string, string> = {
      east: 'Eastern',
      eastern: 'Eastern',
      kigali: 'Kigali City',
      'kigali city': 'Kigali City',
      north: 'Northern',
      northern: 'Northern',
      south: 'Southern',
      southern: 'Southern',
      west: 'Western',
      western: 'Western',
    };
    // Only aggregate these official provinces
    const officialProvinces = [
      'Kigali City',
      'Eastern',
      'Northern',
      'Southern',
      'Western',
    ];

    // Always use the official provinces for the map, not the raw provincesList
    const provinces = officialProvinces.map((provName) => {
      // Normalize province names in data to match official names
      const provPatients = patients.filter((p) => {
        const raw = (p.province || '').trim().toLowerCase();
        const dbProv = provinceNameMap[raw] || '';
        return dbProv === provName;
      });
      const provFacilities = facilities.filter((f) => {
        const raw = (f.province || '').trim().toLowerCase();
        const dbProv = provinceNameMap[raw] || '';
        return dbProv === provName;
      });
      // Breakdown
      const palliative = provPatients.filter((p) => p.palliative_care).length;
      const ncd = provPatients.filter((p) => p.enrollment).length;
      // Staff and CHWs
      let staff = 0;
      let chws = 0;
      provFacilities.forEach((fac) => {
        staff += fac.users.filter((u) =>
          [
            'Doctor',
            'Nurse',
            'DataManager',
            'MEOfficer',
            'FocalPointStaff',
          ].includes(u.role),
        ).length;
        chws += fac.users.filter((u) =>
          ['CHO', 'CHOSupervisor'].includes(u.role),
        ).length;
      });
      return {
        name: provName,
        coords: PROVINCE_COORDS[provName] || [0, 0],
        patients: provPatients.length,
        facilities: provFacilities.length,
        breakdown: {
          palliative,
          ncd,
          staff,
          chws,
        },
        activeCases: 0, // TODO: Add real logic if needed
        trend: 'up', // TODO: Add real trend logic if needed
      };
    });

    // Facility-level aggregation
    const facilitiesOut = facilities
      .map((fac) => {
        // Normalize province name for facility
        const raw = (fac.province || '').trim().toLowerCase();
        const normalizedProvince = provinceNameMap[raw] || '';
        // Only include facilities in official provinces
        if (!officialProvinces.includes(normalizedProvince)) return null;
        return {
          id: fac.id,
          name: fac.name,
          // Use facility's own latitude/longitude for coords, or [0,0] if missing
          coords:
            typeof fac.longitude === 'number' &&
            typeof fac.latitude === 'number'
              ? [fac.longitude, fac.latitude]
              : [0, 0],
          province: normalizedProvince,
          type: fac.type,
          patients: fac.patients.length,
          staff: fac.users.filter((u) =>
            [
              'Doctor',
              'Nurse',
              'DataManager',
              'MEOfficer',
              'FocalPointStaff',
            ].includes(u.role),
          ).length,
        };
      })
      .filter(Boolean);

    return {
      provinces,
      facilities: facilitiesOut,
    };
  }
}
