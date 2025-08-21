import { Test, TestingModule } from '@nestjs/testing';
import { DiagnosisStagesController } from './diagnosis-stages.controller';
import { DiagnosisStagesService } from './diagnosis-stages.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('DiagnosisStagesController', () => {
  let controller: DiagnosisStagesController;
  let service: DiagnosisStagesService;
  let prisma: PrismaService;
  let testUser: any;
  let testDiagnosisStage: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [DiagnosisStagesController],
      providers: [DiagnosisStagesService],
    }).compile();

    controller = module.get<DiagnosisStagesController>(
      DiagnosisStagesController,
    );
    service = module.get<DiagnosisStagesService>(DiagnosisStagesService);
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

    // Create a test diagnosis stage
    testDiagnosisStage = await prisma.diagnosisStage.create({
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
    it('should create a new diagnosis stage successfully', async () => {
      const createDiagnosisStageDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.create(createDiagnosisStageDto);

      expect(result).toBeDefined();
      expect(result.name).toBe(createDiagnosisStageDto.name);
      expect(result.id).toBeDefined();
      expect(result.created_at).toBeDefined();
      expect(result.updated_at).toBeDefined();
      expect(result.deleted_at).toBeNull();
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const createDiagnosisStageDto = {
        name: '',
      };

      await expect(controller.create(createDiagnosisStageDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when diagnosis stage already exists', async () => {
      const createDiagnosisStageDto = {
        name: testDiagnosisStage.name,
      };

      await expect(controller.create(createDiagnosisStageDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findAll', () => {
    it('should return an array of diagnosis stages', async () => {
      // Create additional test diagnosis stages
      await prisma.diagnosisStage.createMany({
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
      expect(result.length).toBeGreaterThanOrEqual(3); // Including the initial test diagnosis stage
    });

    it('should return empty array when no diagnosis stages exist', async () => {
      await prisma.diagnosisStage.deleteMany();
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return a diagnosis stage by id', async () => {
      const result = await controller.findOne(testDiagnosisStage.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testDiagnosisStage.id);
      expect(result.name).toBe(testDiagnosisStage.name);
    });

    it('should throw NotFoundException when diagnosis stage does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a diagnosis stage successfully', async () => {
      const updateDiagnosisStageDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.update(
        testDiagnosisStage.id,
        updateDiagnosisStageDto,
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(testDiagnosisStage.id);
      expect(result.name).toBe(updateDiagnosisStageDto.name);
      expect(result.updated_at).toBeDefined();
    });

    it('should throw NotFoundException when updating non-existent diagnosis stage', async () => {
      const nonExistentId = faker.string.uuid();
      const updateDiagnosisStageDto = {
        name: faker.commerce.productName(),
      };

      await expect(
        controller.update(nonExistentId, updateDiagnosisStageDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateDiagnosisStageDto = {
        name: '',
      };

      await expect(
        controller.update(testDiagnosisStage.id, updateDiagnosisStageDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete a diagnosis stage successfully', async () => {
      const result = await controller.remove(testDiagnosisStage.id);
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the diagnosis stage is not returned in findAll
      const allDiagnosisStages = await controller.findAll();
      expect(
        allDiagnosisStages.find((d) => d.id === testDiagnosisStage.id),
      ).toBeUndefined();
    });

    it('should throw NotFoundException when deleting non-existent diagnosis stage', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.remove(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
