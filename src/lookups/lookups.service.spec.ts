import { Test, TestingModule } from '@nestjs/testing';
import { LookupsService } from './lookups.service';
import { PrismaService } from '../prisma/prisma.service';

describe('LookupsService', () => {
  let service: LookupsService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LookupsService,
        {
          provide: PrismaService,
          useValue: {
            facility: {
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<LookupsService>(LookupsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getFacilities', () => {
    it('should return an array of facilities', async () => {
      const mockFacilities = [
        {
          id: '1',
          name: 'Test Facility',
          code: 'TF001',
          type: 'Hospital',
          province: 'Test Province',
          deletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      jest.spyOn(prismaService.facility, 'findMany').mockResolvedValue(mockFacilities);

      const result = await service.getFacilities();
      expect(result).toEqual(mockFacilities);
      expect(prismaService.facility.findMany).toHaveBeenCalledWith({
        select: {
          id: true,
          name: true,
          code: true,
          type: true,
          province: true
        },
      });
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
      const sortedResult = [...result].sort((a, b) => a.name.localeCompare(b.name));
      expect(result).toEqual(sortedResult);
    });
  });
}); 