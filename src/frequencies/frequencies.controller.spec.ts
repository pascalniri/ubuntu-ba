import { Test, TestingModule } from '@nestjs/testing';
import { FrequenciesController } from './frequencies.controller';
import { FrequenciesService } from './frequencies.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('FrequenciesController', () => {
  let controller: FrequenciesController;
  let service: FrequenciesService;
  let prisma: PrismaService;
  let testUser: any;
  let testFrequency: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [FrequenciesController],
      providers: [FrequenciesService],
    }).compile();

    controller = module.get<FrequenciesController>(FrequenciesController);
    service = module.get<FrequenciesService>(FrequenciesService);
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

    // Create a test frequency
    testFrequency = await prisma.frequencies.create({
      data: {
        code: faker.string.alphanumeric(6).toUpperCase(),
        name: faker.commerce.productName(),
        description: faker.lorem.sentence(),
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
    it('should create a new frequency successfully', async () => {
      const createFrequencyDto = {
        code: faker.string.alphanumeric(6).toUpperCase(),
        name: faker.commerce.productName(),
        description: faker.lorem.sentence(),
      };

      const result = await controller.create(
        { user: { sub: testUser.id } },
        createFrequencyDto,
      );

      expect(result).toBeDefined();
      expect(result.code).toBe(createFrequencyDto.code);
      expect(result.name).toBe(createFrequencyDto.name);
      expect(result.description).toBe(createFrequencyDto.description);
    });

    it('should throw BadRequestException when code or name is not provided', async () => {
      const createFrequencyDto = {
        code: '',
        name: '',
        description: faker.lorem.sentence(),
      };

      await expect(
        controller.create({ user: { sub: testUser.id } }, createFrequencyDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when frequency already exists', async () => {
      const createFrequencyDto = {
        code: testFrequency.code,
        name: testFrequency.name,
        description: faker.lorem.sentence(),
      };

      await expect(
        controller.create({ user: { sub: testUser.id } }, createFrequencyDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return an array of frequencies', async () => {
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty array when no frequencies exist', async () => {
      await prisma.frequencies.deleteMany();
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return a frequency by id', async () => {
      const result = await controller.findOne(testFrequency.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testFrequency.id);
      expect(result.code).toBe(testFrequency.code);
      expect(result.name).toBe(testFrequency.name);
      expect(result.description).toBe(testFrequency.description);
    });

    it('should throw NotFoundException when frequency does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a frequency successfully', async () => {
      const updateFrequencyDto = {
        name: faker.commerce.productName(),
        description: faker.lorem.sentence(),
      };

      const result = await controller.update(
        { user: { sub: testUser.id } },
        testFrequency.id,
        updateFrequencyDto,
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(testFrequency.id);
      expect(result.name).toBe(updateFrequencyDto.name);
      expect(result.description).toBe(updateFrequencyDto.description);
    });

    it('should throw NotFoundException when updating non-existent frequency', async () => {
      const nonExistentId = faker.string.uuid();
      const updateFrequencyDto = {
        name: faker.commerce.productName(),
        description: faker.lorem.sentence(),
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          nonExistentId,
          updateFrequencyDto,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateFrequencyDto = {
        name: '',
        description: faker.lorem.sentence(),
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          testFrequency.id,
          updateFrequencyDto,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when updating with existing data', async () => {
      const createFrequencyDto = {
        code: faker.string.alphanumeric(6).toUpperCase(),
        name: faker.commerce.productName(),
        description: faker.lorem.sentence(),
      };

      const result = await controller.create(
        { user: { sub: testUser.id } },
        createFrequencyDto,
      );

      const updateFrequencyDto = {
        name: result.name,
        description: faker.lorem.sentence(),
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          testFrequency.id,
          updateFrequencyDto,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete a frequency successfully', async () => {
      const result = await controller.remove(
        { user: { sub: testUser.id } },
        testFrequency.id,
      );
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the frequency is not returned in findAll
      const allFrequencies = await controller.findAll();
      expect(
        allFrequencies.find((f) => f.id === testFrequency.id),
      ).toBeUndefined();
    });

    it('should throw NotFoundException when deleting non-existent frequency', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(
        controller.remove({ user: { sub: testUser.id } }, nonExistentId),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
