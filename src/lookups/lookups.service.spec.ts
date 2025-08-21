import { Test, TestingModule } from '@nestjs/testing';
import { LookupsService } from './lookups.service';
import { PrismaService } from '../prisma/prisma.service';
import { PrismaModule } from '../prisma/prisma.module';
import { faker } from '@faker-js/faker';

describe('LookupsService', () => {
  let service: LookupsService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [LookupsService],
    }).compile();

    service = module.get<LookupsService>(LookupsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await prismaService.$disconnect();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getFacilities', () => {
    it('should return an array of facilities', async () => {
      // Create test facilities
      const facilities = await Promise.all([
        prismaService.facility.create({
          data: {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
        }),
        prismaService.facility.create({
          data: {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
        }),
      ]);

      const result = await service.getFacilities();

      expect(Array.isArray(result)).toBe(true);
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: facilities[0].id,
            name: facilities[0].name,
            code: facilities[0].code,
            type: facilities[0].type,
            province: facilities[0].province,
          }),
          expect.objectContaining({
            id: facilities[1].id,
            name: facilities[1].name,
            code: facilities[1].code,
            type: facilities[1].type,
            province: facilities[1].province,
          }),
        ]),
      );
    });
  });

  describe('getCountries', () => {
    it('should return an array of countries', () => {
      const result = service.getCountries();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
      expect(result[0]).toHaveProperty('code');
      expect(result[0]).toHaveProperty('dial_code');
      expect(result[0]).toHaveProperty('flag_url');
    });

    it('should return countries sorted by name', () => {
      const result = service.getCountries();
      const sortedResult = [...result].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
      expect(result).toEqual(sortedResult);
    });
  });
});
