import { Test, TestingModule } from '@nestjs/testing';
import { FacilitiesService } from './facilities.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';
import { NotFoundException } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { faker } from '@faker-js/faker';

describe('FacilitiesService', () => {
  let service: FacilitiesService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      providers: [FacilitiesService],
    }).compile();

    service = module.get<FacilitiesService>(FacilitiesService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await prismaService.$disconnect();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new facility', async () => {
      const createFacilityDto = {
        name: faker.company.name(),
        code: faker.string.alphanumeric(6).toUpperCase(),
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      };

      const result = await service.create(createFacilityDto);

      expect(result).toMatchObject(createFacilityDto);
      expect(result.id).toBeDefined();
      expect(result.created_at).toBeDefined();
      expect(result.updated_at).toBeDefined();
      expect(result.deleted_at).toBeNull();

      // Verify the facility was actually created in the database
      const createdFacility = await prismaService.facility.findFirst({
        where: { id: result.id },
      });
      expect(createdFacility).toBeDefined();
      expect(createdFacility).toMatchObject(createFacilityDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of facilities', async () => {
      // Create test facilities
      await Promise.all([
        service.create({
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        }),
        service.create({
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        }),
      ]);

      const result = await service.findAll();

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('findOne', () => {
    it('should return a facility by id', async () => {
      const facility = await service.create({
        name: faker.company.name(),
        code: faker.string.alphanumeric(6).toUpperCase(),
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      });

      const result = await service.findOne(facility.id);
      expect(result).toMatchObject(facility);
    });

    it('should throw NotFoundException if facility not found', async () => {
      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a facility', async () => {
      const facility = await service.create({
        name: faker.company.name(),
        code: faker.string.alphanumeric(6).toUpperCase(),
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      });

      const updateFacilityDto = {
        name: faker.company.name(),
      };

      const result = await service.update(facility.id, updateFacilityDto);

      expect(result.name).toBe(updateFacilityDto.name);
      expect(result.code).toBe(facility.code);
      expect(result.type).toBe(facility.type);
      expect(result.province).toBe(facility.province);

      // Verify the facility was actually updated in the database
      const updatedFacility = await prismaService.facility.findFirst({
        where: { id: facility.id },
      });
      expect(updatedFacility).toBeDefined();
      expect(updatedFacility?.name).toBe(updateFacilityDto.name);
    });

    it('should throw NotFoundException if facility not found', async () => {
      await expect(service.update('non-existent-id', {})).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should soft delete a facility', async () => {
      const facility = await service.create({
        name: faker.company.name(),
        code: faker.string.alphanumeric(6).toUpperCase(),
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      });

      const result = await service.remove(facility.id);

      expect(result.deleted_at).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the facility was actually soft deleted in the database
      const deletedFacility = await prismaService.facility.findFirst({
        where: { id: facility.id },
      });
      expect(deletedFacility).toBeDefined();
      expect(deletedFacility?.deleted_at).not.toBeNull();
    });

    it('should throw NotFoundException if facility not found', async () => {
      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('restore', () => {
    it('should restore a soft deleted facility', async () => {
      const facility = await service.create({
        name: faker.company.name(),
        code: faker.string.alphanumeric(6).toUpperCase(),
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      });

      // First soft delete the facility
      await service.remove(facility.id);

      const result = await service.restore(facility.id);

      expect(result.deleted_at).toBeNull();

      // Verify the facility was actually restored in the database
      const restoredFacility = await prismaService.facility.findFirst({
        where: { id: facility.id },
      });
      expect(restoredFacility).toBeDefined();
      expect(restoredFacility?.deleted_at).toBeNull();
    });

    it('should throw NotFoundException if facility not found', async () => {
      await expect(service.restore('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
