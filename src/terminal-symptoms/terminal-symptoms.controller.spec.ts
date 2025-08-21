import { Test, TestingModule } from '@nestjs/testing';
import { TerminalSymptomsController } from './terminal-symptoms.controller';
import { TerminalSymptomsService } from './terminal-symptoms.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('TerminalSymptomsController', () => {
  let controller: TerminalSymptomsController;
  let service: TerminalSymptomsService;
  let prisma: PrismaService;
  let testUser: any;
  let testTerminalSymptom: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [TerminalSymptomsController],
      providers: [TerminalSymptomsService],
    }).compile();

    controller = module.get<TerminalSymptomsController>(
      TerminalSymptomsController,
    );
    service = module.get<TerminalSymptomsService>(TerminalSymptomsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    // Only clear target table to avoid foreign key constraint violations.
    await prisma.terminalSymptom.deleteMany({});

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

    // Create a test terminal symptom
    testTerminalSymptom = await prisma.terminalSymptom.create({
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
    it('should create a new terminal symptom successfully', async () => {
      const createTerminalSymptomDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.create(createTerminalSymptomDto);

      expect(result).toBeDefined();
      expect(result.name).toBe(createTerminalSymptomDto.name);
      expect(result.id).toBeDefined();
      expect(result.created_at).toBeDefined();
      expect(result.updated_at).toBeDefined();
      expect(result.deleted_at).toBeNull();
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const createTerminalSymptomDto = {
        name: '',
      };

      await expect(controller.create(createTerminalSymptomDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when terminal symptom already exists', async () => {
      const createTerminalSymptomDto = {
        name: testTerminalSymptom.name,
      };

      await expect(controller.create(createTerminalSymptomDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findAll', () => {
    it('should return an array of terminal symptoms', async () => {
      // Create additional test terminal symptoms
      await prisma.terminalSymptom.createMany({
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
      expect(result.length).toBeGreaterThanOrEqual(3); // Including the initial test terminal symptom
    });

    it('should not return deleted terminal symptoms', async () => {
      // Create and delete a terminal symptom
      const terminalSymptom = await controller.create({
        name: faker.commerce.productName(),
      });
      await controller.remove(terminalSymptom.id);

      const result = await controller.findAll();
      expect(result.find((s) => s.id === terminalSymptom.id)).toBeUndefined();
    });
  });

  describe('findOne', () => {
    it('should return a terminal symptom by id', async () => {
      const result = await controller.findOne(testTerminalSymptom.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testTerminalSymptom.id);
      expect(result.name).toBe(testTerminalSymptom.name);
    });

    it('should throw NotFoundException when terminal symptom does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a terminal symptom successfully', async () => {
      const updateTerminalSymptomDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.update(
        testTerminalSymptom.id,
        updateTerminalSymptomDto,
      );
      expect(result).toBeDefined();
      expect(result.id).toBe(testTerminalSymptom.id);
      expect(result.name).toBe(updateTerminalSymptomDto.name);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateTerminalSymptomDto = {
        name: '',
      };

      await expect(
        controller.update(testTerminalSymptom.id, updateTerminalSymptomDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when terminal symptom does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      const updateTerminalSymptomDto = {
        name: faker.commerce.productName(),
      };

      await expect(
        controller.update(nonExistentId, updateTerminalSymptomDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft delete a terminal symptom successfully', async () => {
      const result = await controller.remove(testTerminalSymptom.id);
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the terminal symptom is not returned in findAll
      const allTerminalSymptoms = await controller.findAll();
      expect(
        allTerminalSymptoms.find((s) => s.id === testTerminalSymptom.id),
      ).toBeUndefined();
    });

    it('should throw NotFoundException when terminal symptom does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.remove(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
