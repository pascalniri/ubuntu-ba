import { Test, TestingModule } from '@nestjs/testing';
import { InterventionsController } from './interventions.controller';
import { InterventionsService } from './interventions.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('InterventionsController', () => {
  let controller: InterventionsController;
  let service: InterventionsService;
  let prisma: PrismaService;
  let testUser: any;
  let testIntervention: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [InterventionsController],
      providers: [InterventionsService],
    }).compile();

    controller = module.get<InterventionsController>(InterventionsController);
    service = module.get<InterventionsService>(InterventionsService);
    prisma = module.get<PrismaService>(PrismaService);

    // Create a test user
    testUser = await prisma.user.create({
      data: {
        email: faker.internet.email(),
        password: faker.internet.password(),
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        phone_number: faker.phone.number(),
        gender: faker.helpers.arrayElement(['Male', 'Female']),
        role: 'Admin',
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

    // Create a test intervention
    testIntervention = await prisma.intervention.create({
      data: {
        name: faker.word.noun(),
        category: faker.word.adjective(),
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
    it('should create a new intervention successfully', async () => {
      const createInterventionDto = {
        name: faker.word.noun(),
        category: faker.word.adjective(),
        description: faker.lorem.sentence(),
      };

      const result = await controller.create({ user: { sub: testUser.id } }, createInterventionDto);

      expect(result).toBeDefined();
      expect(result.name).toBe(createInterventionDto.name);
      expect(result.category).toBe(createInterventionDto.category);
      expect(result.description).toBe(createInterventionDto.description);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const createInterventionDto = {
        name: '',
        category: 'Physical',
        description: 'Test description',
      };

      await expect(controller.create({ user: { sub: testUser.id } }, createInterventionDto))
        .rejects
        .toThrow(BadRequestException);
    });

    it('should throw BadRequestException when intervention already exists', async () => {
      const createInterventionDto = {
        name: testIntervention.name,
        category: 'Physical',
        description: 'Test description',
      };

      await expect(controller.create({ user: { sub: testUser.id } }, createInterventionDto))
        .rejects
        .toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return an array of interventions', async () => {
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty array when no interventions exist', async () => {
      await prisma.intervention.deleteMany();
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return an intervention by id', async () => {
      const result = await controller.findOne(testIntervention.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testIntervention.id);
      expect(result.name).toBe(testIntervention.name);
      expect(result.category).toBe(testIntervention.category);
      expect(result.description).toBe(testIntervention.description);
    });

    it('should throw NotFoundException when intervention does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId))
        .rejects
        .toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an intervention successfully', async () => {
      const updateInterventionDto = {
        name: faker.word.noun(),
        category: faker.word.adjective(),
        description: faker.lorem.sentence(),
      };

      const result = await controller.update({ user: { sub: testUser.id } }, testIntervention.id, updateInterventionDto);

      expect(result).toBeDefined();
      expect(result.id).toBe(testIntervention.id);
      expect(result.name).toBe(updateInterventionDto.name);
      expect(result.category).toBe(updateInterventionDto.category);
      expect(result.description).toBe(updateInterventionDto.description);
    });

    it('should throw NotFoundException when updating non-existent intervention', async () => {
      const nonExistentId = faker.string.uuid();
      const updateInterventionDto = {
        name: 'Updated Name',
        category: 'Physical',
        description: 'Updated description',
      };

      await expect(controller.update({ user: { sub: testUser.id } }, nonExistentId, updateInterventionDto))
        .rejects
        .toThrow(NotFoundException);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateInterventionDto = {
        name: '',
        category: 'Physical',
        description: 'Test description',
      };

      await expect(controller.update({ user: { sub: testUser.id } }, testIntervention.id, updateInterventionDto))
        .rejects
        .toThrow(BadRequestException);
    });

    it('should throw BadRequestException when updating with existing name', async () => {
      // Create another intervention first
      const anotherIntervention = await prisma.intervention.create({
        data: {
          name: faker.word.noun(),
          category: faker.word.adjective(),
          description: faker.lorem.sentence(),
        },
      });

      const updateInterventionDto = {
        name: anotherIntervention.name,
        category: 'Physical',
        description: 'Test description',
      };

      await expect(controller.update({ user: { sub: testUser.id } }, testIntervention.id, updateInterventionDto))
        .rejects
        .toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete an intervention successfully', async () => {
      const result = await controller.remove({ user: { sub: testUser.id } }, testIntervention.id);
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the intervention is not returned in findAll
      const allInterventions = await controller.findAll();
      expect(allInterventions.find(i => i.id === testIntervention.id)).toBeUndefined();
    });

    it('should throw NotFoundException when deleting non-existent intervention', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.remove({ user: { sub: testUser.id } }, nonExistentId))
        .rejects
        .toThrow(NotFoundException);
    });
  });
}); 