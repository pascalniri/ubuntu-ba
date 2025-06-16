import { Test, TestingModule } from '@nestjs/testing';
import { MedicinesController } from './medicines.controller';
import { MedicinesService } from './medicines.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '../auth/dto/create-user.dto';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

interface Medicine {
  id: string;
  name: string;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

describe('MedicinesController', () => {
  let controller: MedicinesController;
  let prisma: PrismaService;
  let testUser: any;
  let doctorUser: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [MedicinesController],
      providers: [MedicinesService],
    }).compile();

    controller = module.get<MedicinesController>(MedicinesController);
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
            type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
            province: faker.location.state(),
          },
        },
      },
    });

    // Create a test doctor user
    doctorUser = await prisma.user.create({
      data: {
        email: faker.internet.email(),
        password: faker.internet.password(),
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        phone_number: faker.phone.number(),
        gender: faker.helpers.arrayElement(['Male', 'Female']),
        role: UserRole.Doctor,
        is_active: true,
        is_superuser: false,
        facility: {
          create: {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
            province: faker.location.state(),
          },
        },
      },
    });
  });

  afterEach(async () => {
    // Clean up test data
    await prisma.$executeRaw`DELETE FROM "Medicine" WHERE deleted_at IS NOT NULL`;
  });

  afterAll(async () => {
    // Clean up test users and their facilities
    await prisma.user.deleteMany({
      where: {
        id: {
          in: [testUser.id, doctorUser.id],
        },
      },
    });
    await prisma.$disconnect();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new medicine', async () => {
      const createMedicineDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.create({ user: testUser }, createMedicineDto);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.name).toBe(createMedicineDto.name);
      expect(result.created_at).toBeDefined();
      expect(result.updated_at).toBeDefined();
      expect(result.deleted_at).toBeNull();
    });

    it('should throw error when creating medicine with empty name', async () => {
      const createMedicineDto = {
        name: '',
      };

      await expect(controller.create({ user: testUser }, createMedicineDto))
        .rejects.toThrow('Medicine name is required and must be at least 3 characters long');
    });

    it('should throw BadRequestException when creating medicine with name less than 3 characters', async () => {
      const createMedicineDto = {
        name: 'ab',
      };

      await expect(controller.create({ user: testUser }, createMedicineDto))
        .rejects.toThrow('Medicine name is required and must be at least 3 characters long');
    });

    it.skip('should throw error when non-admin user tries to create medicine', async () => {
      const createMedicineDto = {
        name: faker.commerce.productName(),
      };

      await expect(controller.create({ user: doctorUser }, createMedicineDto))
        .rejects.toThrow(new ForbiddenException('Admin access required'));
    });
  });

  describe('findAll', () => {
    it('should return an array of medicines', async () => {
      // Create test medicines
      const medicines = await Promise.all([
        controller.create({ user: testUser }, { name: faker.commerce.productName() }),
        controller.create({ user: testUser }, { name: faker.commerce.productName() }),
        controller.create({ user: testUser }, { name: faker.commerce.productName() }),
      ]);

      const result = await controller.findAll();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(3);
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining(medicines[0]),
          expect.objectContaining(medicines[1]),
          expect.objectContaining(medicines[2]),
        ]),
      );
    });

    it('should not return deleted medicines', async () => {
      // Create and delete a medicine
      const medicine = await controller.create({ user: testUser }, { name: faker.commerce.productName() });
      await controller.remove({ user: testUser }, medicine.id);

      const result = await controller.findAll();
      expect(result.find(m => m.id === medicine.id)).toBeUndefined();
    });
  });

  describe('findOne', () => {
    it('should return a medicine by id', async () => {
      const medicine = await controller.create({ user: testUser }, { name: faker.commerce.productName() });

      const result = await controller.findOne(medicine.id);
      expect(result).toMatchObject(medicine);
    });

    it.skip('should throw NotFoundException when medicine not found', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a medicine', async () => {
      const medicine = await controller.create({ user: testUser }, { name: faker.commerce.productName() });
      const updateDto = { name: faker.commerce.productName() };

      const result = await controller.update({ user: testUser }, medicine.id, updateDto);

      expect(result).toBeDefined();
      expect(result.id).toBe(medicine.id);
      expect(result.name).toBe(updateDto.name);
      expect(result.updated_at).toBeDefined();
    });

    it.skip('should throw NotFoundException when updating non-existent medicine', async () => {
      const nonExistentId = faker.string.uuid();
      const updateDto = { name: faker.commerce.productName() };

      await expect(controller.update({ user: testUser }, nonExistentId, updateDto))
        .rejects.toThrow(NotFoundException);
    });
     
    it.skip('should throw ForbiddenException when non-admin user tries to update medicine', async () => {
      // First create a medicine as admin
      const medicine = await controller.create({ user: testUser }, { name: faker.commerce.productName() });
      const updateDto = { name: faker.commerce.productName() };

      // Then try to update it as doctor
      await expect(controller.update({ user: doctorUser }, medicine.id, updateDto))
        .rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('should soft delete a medicine', async () => {
      const medicine = await controller.create({ user: testUser }, { name: faker.commerce.productName() });

      await controller.remove({ user: testUser }, medicine.id);

      const result = await prisma.$queryRaw<Medicine[]>`SELECT * FROM "Medicine" WHERE id = ${medicine.id}`;

      expect(result).toBeDefined();
      expect(result[0]?.deleted_at).not.toBeNull();
    });

    it.skip('should throw NotFoundException when deleting non-existent medicine', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.remove({ user: testUser }, nonExistentId))
        .rejects.toThrow(NotFoundException);
    });

    it.skip('should throw ForbiddenException when non-admin user tries to delete medicine', async () => {
      // First create a medicine as admin
      const medicine = await controller.create({ user: testUser }, { name: faker.commerce.productName() });

      // Then try to delete it as doctor
      await expect(controller.remove({ user: doctorUser }, medicine.id))
        .rejects.toThrow(ForbiddenException);
    });
  });
}); 