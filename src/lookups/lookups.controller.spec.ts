import { Test, TestingModule } from '@nestjs/testing';
import { LookupsController } from './lookups.controller';
import { LookupsService } from './lookups.service';
import { ROLES } from './constants/roles.constants';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';

describe('LookupsController', () => {
  let controller: LookupsController;
  let service: LookupsService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
        imports: [PrismaModule],
        controllers: [LookupsController],
        providers: [LookupsService],
    }).compile();

    controller = module.get<LookupsController>(LookupsController);
    service = module.get<LookupsService>(LookupsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getCountries', () => {
    it('should return an array of countries', () => {
      const result = controller.getCountries();
      expect(result).toHaveLength(245);
    });
  });

  describe('getRoles', () => {
    it('should return the actual roles from the system', () => {
      const result = controller.getRoles();

      expect(result).toEqual(ROLES);
      expect(result).toHaveLength(8); // We know there are 8 roles in the system
    });
  });

  describe('getFacilities', () => {
    it('should return an array of facilities', async () => {
      await prismaService.facility.createMany({
        data: [
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
            province: faker.location.state(),
          },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
            province: faker.location.state(),
          },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
            province: faker.location.state(),
          },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
            province: faker.location.state(),
          },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
            province: faker.location.state(),
          }
        ],
      });

      const result = await controller.getFacilities();
      expect(result.length).toBeGreaterThanOrEqual(5);
    });
  });
}); 