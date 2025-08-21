import { Test, TestingModule } from '@nestjs/testing';
import { SymptomsController } from './symptoms.controller';
import { SymptomsService } from './symptoms.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('SymptomsController', () => {
  let controller: SymptomsController;
  let service: SymptomsService;
  let prisma: PrismaService;
  let testUser: any;
  let testSymptom: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [SymptomsController],
      providers: [SymptomsService],
    }).compile();

    controller = module.get<SymptomsController>(SymptomsController);
    service = module.get<SymptomsService>(SymptomsService);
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

    // Create a test symptom
    testSymptom = await prisma.symptom.create({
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
    it('should create a new symptom successfully', async () => {
      const createSymptomDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.create(createSymptomDto);

      expect(result).toBeDefined();
      expect(result.name).toBe(createSymptomDto.name);
      expect(result.id).toBeDefined();
      expect(result.created_at).toBeDefined();
      expect(result.updated_at).toBeDefined();
      expect(result.deleted_at).toBeNull();
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const createSymptomDto = {
        name: '',
      };

      await expect(controller.create(createSymptomDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when symptom already exists', async () => {
      const createSymptomDto = {
        name: testSymptom.name,
      };

      await expect(controller.create(createSymptomDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findAll', () => {
    it('should return an array of symptoms', async () => {
      // Create additional test symptoms
      await prisma.symptom.createMany({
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
      expect(result.length).toBeGreaterThanOrEqual(3); // Including the initial test symptom
    });

    it('should not return deleted symptoms', async () => {
      // Create and delete a symptom
      const symptom = await controller.create({
        name: faker.commerce.productName(),
      });
      await controller.remove(symptom.id);

      const result = await controller.findAll();
      expect(result.find((s) => s.id === symptom.id)).toBeUndefined();
    });
  });

  describe('findOne', () => {
    it('should return a symptom by id', async () => {
      const result = await controller.findOne(testSymptom.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testSymptom.id);
      expect(result.name).toBe(testSymptom.name);
    });

    it('should throw NotFoundException when symptom does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a symptom successfully', async () => {
      const updateSymptomDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.update(testSymptom.id, updateSymptomDto);
      expect(result).toBeDefined();
      expect(result.id).toBe(testSymptom.id);
      expect(result.name).toBe(updateSymptomDto.name);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateSymptomDto = {
        name: '',
      };

      await expect(
        controller.update(testSymptom.id, updateSymptomDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when symptom does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      const updateSymptomDto = {
        name: faker.commerce.productName(),
      };

      await expect(
        controller.update(nonExistentId, updateSymptomDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft delete a symptom successfully', async () => {
      const result = await controller.remove(testSymptom.id);
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the symptom is not returned in findAll
      const allSymptoms = await controller.findAll();
      expect(allSymptoms.find((s) => s.id === testSymptom.id)).toBeUndefined();
    });

    it('should throw NotFoundException when symptom does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.remove(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
