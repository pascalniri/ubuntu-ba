import { Test, TestingModule } from '@nestjs/testing';
import { DiagnosesController } from './diagnoses.controller';
import { DiagnosesService } from './diagnoses.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { NcdCategory, UserRole } from '@prisma/client';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { CreateDiagnosisDto } from './dto/create-diagnosis.dto';
import { UpdateDiagnosisDto } from './dto/update-diagnosis.dto';

describe('DiagnosesController', () => {
  let controller: DiagnosesController;
  let service: DiagnosesService;
  let prisma: PrismaService;
  let testUser: any;
  let testDiagnosis: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [DiagnosesController],
      providers: [DiagnosesService],
    }).compile();

    controller = module.get<DiagnosesController>(DiagnosesController);
    service = module.get<DiagnosesService>(DiagnosesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    await prisma.diagnosis.deleteMany({});
    if (!testUser) {
      testUser = await prisma.user.create({
        data: {
          email: faker.internet.email(),
          password: faker.internet.password(),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: 'Male',
          role: UserRole.Admin,
          is_active: true,
          is_superuser: false,
          facility: {
            create: {
              name: faker.company.name(),
              code: faker.string.alphanumeric(6).toUpperCase(),
              type: 'Hospital',
              province: faker.location.state(),
            },
          },
        },
      });
    }
    testDiagnosis = await prisma.diagnosis.create({
      data: {
        code: faker.string.alphanumeric(6).toUpperCase(),
        label: faker.commerce.productName(),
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
    it('should create a new diagnosis successfully', async () => {
      const createDiagnosisDto: CreateDiagnosisDto = {
        code: faker.string.alphanumeric(6).toUpperCase(),
        label: faker.commerce.productName(),
        ncdCategory: NcdCategory.CARDIOVASCULAR,
      };

      const result = await controller.create(
        { user: { sub: testUser.id } },
        createDiagnosisDto,
      );

      expect(result).toBeDefined();
      expect(result.code).toBe(createDiagnosisDto.code);
      expect(result.label).toBe(createDiagnosisDto.label);
      expect(result.ncdCategory).toBe(NcdCategory.CARDIOVASCULAR);
      expect(result.isCancer).toBe(false);
    });

    it('should derive isCancer when ncdCategory is CANCER', async () => {
      const createDiagnosisDto: CreateDiagnosisDto = {
        code: faker.string.alphanumeric(6).toUpperCase(),
        label: faker.commerce.productName(),
        ncdCategory: NcdCategory.CANCER,
      };

      const result = await controller.create(
        { user: { sub: testUser.id } },
        createDiagnosisDto,
      );

      expect(result.ncdCategory).toBe(NcdCategory.CANCER);
      expect(result.isCancer).toBe(true);
    });

    it('should throw BadRequestException when code is too short', async () => {
      const createDiagnosisDto: CreateDiagnosisDto = {
        code: 'A', // Too short
        label: faker.commerce.productName(),
      };

      await expect(
        controller.create({ user: { sub: testUser.id } }, createDiagnosisDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when label is too short', async () => {
      const createDiagnosisDto: CreateDiagnosisDto = {
        code: faker.string.alphanumeric(6).toUpperCase(),
        label: 'AB', // Too short
      };

      await expect(
        controller.create({ user: { sub: testUser.id } }, createDiagnosisDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException when code already exists', async () => {
      const createDiagnosisDto: CreateDiagnosisDto = {
        code: testDiagnosis.code, // Using existing code
        label: faker.commerce.productName(),
      };

      await expect(
        controller.create({ user: { sub: testUser.id } }, createDiagnosisDto),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return an array of diagnoses', async () => {
      // Create additional test diagnoses
      await prisma.diagnosis.createMany({
        data: [
          {
            code: faker.string.alphanumeric(6).toUpperCase(),
            label: faker.commerce.productName(),
          },
          {
            code: faker.string.alphanumeric(6).toUpperCase(),
            label: faker.commerce.productName(),
          },
        ],
      });

      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(3); // Including the initial test diagnosis
    });

    it('should return empty array when no diagnoses exist', async () => {
      await prisma.diagnosis.deleteMany();
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return a diagnosis by id', async () => {
      const result = await controller.findOne(testDiagnosis.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testDiagnosis.id);
      expect(result.code).toBe(testDiagnosis.code);
      expect(result.label).toBe(testDiagnosis.label);
    });

    it('should throw NotFoundException when diagnosis does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a diagnosis successfully', async () => {
      const updateDiagnosisDto: UpdateDiagnosisDto = {
        label: faker.commerce.productName(),
      };

      const result = await controller.update(
        { user: { sub: testUser.id } },
        testDiagnosis.id,
        updateDiagnosisDto,
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(testDiagnosis.id);
      expect(result.label).toBe(updateDiagnosisDto.label);
      expect(result.code).toBe(testDiagnosis.code); // Code should remain unchanged
    });

    it('should throw NotFoundException when updating non-existent diagnosis', async () => {
      const nonExistentId = faker.string.uuid();
      const updateDiagnosisDto: UpdateDiagnosisDto = {
        label: faker.commerce.productName(),
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          nonExistentId,
          updateDiagnosisDto,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when updating to existing code', async () => {
      // Create another diagnosis
      const anotherDiagnosis = await prisma.diagnosis.create({
        data: {
          code: faker.string.alphanumeric(6).toUpperCase(),
          label: faker.commerce.productName(),
        },
      });

      const updateDiagnosisDto: UpdateDiagnosisDto = {
        code: anotherDiagnosis.code, // Using existing code
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          testDiagnosis.id,
          updateDiagnosisDto,
        ),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should soft delete a diagnosis successfully', async () => {
      const result = await controller.remove(
        { user: { sub: testUser.id } },
        testDiagnosis.id,
      );
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the diagnosis is not returned in findAll
      const allDiagnoses = await controller.findAll();
      expect(
        allDiagnoses.find((d) => d.id === testDiagnosis.id),
      ).toBeUndefined();
    });

    it('should throw NotFoundException when deleting non-existent diagnosis', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(
        controller.remove({ user: { sub: testUser.id } }, nonExistentId),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
