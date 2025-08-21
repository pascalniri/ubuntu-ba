import { Test, TestingModule } from '@nestjs/testing';
import { PainSeverityController } from './pain-severity.controller';
import { PainSeverityService } from './pain-severity.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('PainSeverityController', () => {
  let controller: PainSeverityController;
  let service: PainSeverityService;
  let prisma: PrismaService;
  let testUser: any;
  let testPainSeverity: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [PainSeverityController],
      providers: [PainSeverityService],
    }).compile();

    controller = module.get<PainSeverityController>(PainSeverityController);
    service = module.get<PainSeverityService>(PainSeverityService);
    prisma = module.get<PrismaService>(PrismaService);

    // Create single reusable admin user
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
  });

  beforeEach(async () => {
    // Clean only painSeverity table to avoid duplicates
    await prisma.painSeverity.deleteMany();
    testPainSeverity = await prisma.painSeverity.create({
      data: {
        code: faker.string.alphanumeric(6).toUpperCase(),
        name: faker.commerce.productName(),
        min_value: 1,
        max_value: 3,
        description: 'Mild pain that does not interfere with daily activities',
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
    it('should create a new pain severity level successfully', async () => {
      const createPainSeverityDto = {
        code: faker.string.alphanumeric(6).toUpperCase(),
        name: faker.commerce.productName(),
        min_value: 4,
        max_value: 6,
        description:
          'Moderate pain that may interfere with some daily activities',
      };

      const result = await controller.create(createPainSeverityDto);

      expect(result).toBeDefined();
      expect(result.code).toBe(createPainSeverityDto.code);
      expect(result.name).toBe(createPainSeverityDto.name);
      expect(result.min_value).toBe(createPainSeverityDto.min_value);
      expect(result.max_value).toBe(createPainSeverityDto.max_value);
      expect(result.description).toBe(createPainSeverityDto.description);
      expect(result.id).toBeDefined();
      expect(result.created_at).toBeDefined();
      expect(result.updated_at).toBeDefined();
      expect(result.deleted_at).toBeNull();
    });

    it('should throw BadRequestException when required fields are not provided', async () => {
      const createPainSeverityDto = {
        code: '',
        name: '',
        min_value: 1,
        max_value: 3,
        description: '',
      };

      await expect(controller.create(createPainSeverityDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when pain severity level already exists', async () => {
      const createPainSeverityDto = {
        code: testPainSeverity.code,
        name: 'Different Name',
        min_value: 1,
        max_value: 3,
        description: 'Different description',
      };

      await expect(controller.create(createPainSeverityDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findAll', () => {
    it('should return an array of pain severity levels', async () => {
      // Create additional test pain severity levels
      await prisma.painSeverity.createMany({
        data: [
          {
            code: faker.string.alphanumeric(6).toUpperCase(),
            name: faker.commerce.productName(),
            min_value: 4,
            max_value: 6,
            description:
              'Moderate pain that may interfere with some daily activities',
          },
          {
            code: faker.string.alphanumeric(6).toUpperCase(),
            name: faker.commerce.productName(),
            min_value: 7,
            max_value: 8,
            description:
              'Severe pain that significantly interferes with daily activities',
          },
        ],
      });

      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(3); // Including the initial test pain severity
    });

    it('should not return deleted pain severity levels', async () => {
      // Create and delete a pain severity level
      const painSeverity = await controller.create({
        code: faker.string.alphanumeric(6).toUpperCase(),
        name: faker.commerce.productName(),
        min_value: 9,
        max_value: 10,
        description:
          'Very severe pain that completely interferes with daily activities',
      });
      await controller.remove(painSeverity.id);

      const result = await controller.findAll();
      expect(result.find((p) => p.id === painSeverity.id)).toBeUndefined();
    });
  });

  describe('findOne', () => {
    it('should return a pain severity level by id', async () => {
      const result = await controller.findOne(testPainSeverity.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testPainSeverity.id);
      expect(result.code).toBe(testPainSeverity.code);
      expect(result.name).toBe(testPainSeverity.name);
    });

    it('should throw NotFoundException when pain severity level does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a pain severity level successfully', async () => {
      const updatePainSeverityDto = {
        name: 'Updated Pain Level',
        description: 'Updated description',
      };

      const result = await controller.update(
        testPainSeverity.id,
        updatePainSeverityDto,
      );
      expect(result).toBeDefined();
      expect(result.id).toBe(testPainSeverity.id);
      expect(result.name).toBe(updatePainSeverityDto.name);
      expect(result.description).toBe(updatePainSeverityDto.description);
    });

    it('should throw BadRequestException when updating with invalid data', async () => {
      const updatePainSeverityDto = {
        name: '',
        description: '',
      };

      await expect(
        controller.update(testPainSeverity.id, updatePainSeverityDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when pain severity level does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      const updatePainSeverityDto = {
        name: 'Updated Name',
        description: 'Updated description',
      };

      await expect(
        controller.update(nonExistentId, updatePainSeverityDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when updating with existing data', async () => {
      const createPainSeverityDto = {
        code: faker.string.alphanumeric(6).toUpperCase(),
        name: faker.commerce.productName(),
        min_value: 4,
        max_value: 6,
        description:
          'Moderate pain that may interfere with some daily activities',
      };

      const result = await controller.create(createPainSeverityDto);
      const updatePainSeverityDto = {
        name: testPainSeverity.name,
        description: 'Updated description',
      };

      await expect(
        controller.update(result.id, updatePainSeverityDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete a pain severity level successfully', async () => {
      const result = await controller.remove(testPainSeverity.id);
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the pain severity level is not returned in findAll
      const allPainSeverityLevels = await controller.findAll();
      expect(
        allPainSeverityLevels.find((p) => p.id === testPainSeverity.id),
      ).toBeUndefined();
    });

    it('should throw NotFoundException when pain severity level does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.remove(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
