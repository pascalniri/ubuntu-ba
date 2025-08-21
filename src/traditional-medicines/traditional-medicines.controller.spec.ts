import { Test, TestingModule } from '@nestjs/testing';
import { TraditionalMedicinesController } from './traditional-medicines.controller';
import { TraditionalMedicinesService } from './traditional-medicines.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('TraditionalMedicinesController', () => {
  let controller: TraditionalMedicinesController;
  let service: TraditionalMedicinesService;
  let prisma: PrismaService;
  let testUser: any;
  let testTraditionalMedicine: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [TraditionalMedicinesController],
      providers: [TraditionalMedicinesService],
    }).compile();

    controller = module.get<TraditionalMedicinesController>(
      TraditionalMedicinesController,
    );
    service = module.get<TraditionalMedicinesService>(
      TraditionalMedicinesService,
    );
    prisma = module.get<PrismaService>(PrismaService);

    // Create a test admin user
    testUser = await prisma.user.create({
      data: {
        email: faker.internet.email(),
        password: faker.internet.password(),
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        phone_number: faker.phone.number(),
        gender: faker.helpers.arrayElement(['Male', 'Female']),
        role: UserRole.Admin,
        is_active: true,
        is_superuser: false,
        facility: {
          create: {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
        },
      },
    });

    // Create a test traditional medicine
    testTraditionalMedicine = await prisma.traditionalMedicine.create({
      data: {
        name: faker.commerce.productName(),
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new traditional medicine type successfully', async () => {
      const createTraditionalMedicineDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.create(createTraditionalMedicineDto);

      expect(result).toBeDefined();
      expect(result.name).toBe(createTraditionalMedicineDto.name);
      expect(result.id).toBeDefined();
      expect(result.created_at).toBeDefined();
      expect(result.updated_at).toBeDefined();
      expect(result.deleted_at).toBeNull();
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const createTraditionalMedicineDto = {
        name: '',
      };

      await expect(
        controller.create(createTraditionalMedicineDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when traditional medicine type already exists', async () => {
      const createTraditionalMedicineDto = {
        name: testTraditionalMedicine.name,
      };

      await expect(
        controller.create(createTraditionalMedicineDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return an array of traditional medicine types', async () => {
      // Create additional test traditional medicines
      await prisma.traditionalMedicine.createMany({
        data: [
          {
            name: faker.commerce.productName(),
          },
          {
            name: faker.commerce.productName(),
          },
        ],
      });

      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(3); // Including the initial test traditional medicine
    });

    it('should not return deleted traditional medicine types', async () => {
      // Create and delete a traditional medicine
      const traditionalMedicine = await controller.create({
        name: faker.commerce.productName(),
      });
      await controller.remove(traditionalMedicine.id);

      const result = await controller.findAll();
      expect(
        result.find((m) => m.id === traditionalMedicine.id),
      ).toBeUndefined();
    });
  });

  describe('findOne', () => {
    it('should return a traditional medicine type by id', async () => {
      const result = await controller.findOne(testTraditionalMedicine.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testTraditionalMedicine.id);
      expect(result.name).toBe(testTraditionalMedicine.name);
    });

    it('should throw NotFoundException when traditional medicine type does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a traditional medicine type successfully', async () => {
      const updateTraditionalMedicineDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.update(
        testTraditionalMedicine.id,
        updateTraditionalMedicineDto,
      );
      expect(result).toBeDefined();
      expect(result.id).toBe(testTraditionalMedicine.id);
      expect(result.name).toBe(updateTraditionalMedicineDto.name);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateTraditionalMedicineDto = {
        name: '',
      };

      await expect(
        controller.update(
          testTraditionalMedicine.id,
          updateTraditionalMedicineDto,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when traditional medicine type does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      const updateTraditionalMedicineDto = {
        name: faker.commerce.productName(),
      };

      await expect(
        controller.update(nonExistentId, updateTraditionalMedicineDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft delete a traditional medicine type successfully', async () => {
      const result = await controller.remove(testTraditionalMedicine.id);
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the traditional medicine type is not returned in findAll
      const allTraditionalMedicines = await controller.findAll();
      expect(
        allTraditionalMedicines.find(
          (m) => m.id === testTraditionalMedicine.id,
        ),
      ).toBeUndefined();
    });

    it('should throw NotFoundException when traditional medicine type does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.remove(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
