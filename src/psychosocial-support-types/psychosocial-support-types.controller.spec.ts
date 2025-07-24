import { Test, TestingModule } from '@nestjs/testing';
import { PsychosocialSupportTypesController } from './psychosocial-support-types.controller';
import { PsychosocialSupportTypesService } from './psychosocial-support-types.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '../auth/dto/create-user.dto';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('PsychosocialSupportTypesController', () => {
  let controller: PsychosocialSupportTypesController;
  let service: PsychosocialSupportTypesService;
  let prisma: PrismaService;
  let testUser: any;
  let testType: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [PsychosocialSupportTypesController],
      providers: [PsychosocialSupportTypesService],
    }).compile();

    controller = module.get<PsychosocialSupportTypesController>(PsychosocialSupportTypesController);
    service = module.get<PsychosocialSupportTypesService>(PsychosocialSupportTypesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    // Clear all relevant tables before each test
    await prisma.$transaction([
      prisma.psychosocialSupportType.deleteMany({}),
      prisma.user.deleteMany({}),
      prisma.facility.deleteMany({}),
    ]);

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

    // Create a test psychosocial support type
    testType = await prisma.psychosocialSupportType.create({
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
    it('should create a new psychosocial support type successfully', async () => {
      const createTypeDto = {
        name: faker.helpers.arrayElement([
          'Stress Management',
          'Coping Skills Training',
          'Support Groups',
          'Art Therapy',
          'Music Therapy'
        ]),
      };

      const result = await controller.create({ user: { sub: testUser.id } }, createTypeDto);

      expect(result).toBeDefined();
      expect(result.name).toBe(createTypeDto.name);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const createTypeDto = {
        name: '',
      };

      await expect(controller.create({ user: { sub: testUser.id } }, createTypeDto))
        .rejects
        .toThrow(BadRequestException);
    });

    it('should throw BadRequestException when type already exists', async () => {
      const createTypeDto = {
        name: testType.name,
      };

      await expect(controller.create({ user: { sub: testUser.id } }, createTypeDto))
        .rejects
        .toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return an array of psychosocial support types', async () => {
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty array when no types exist', async () => {
      await prisma.psychosocialSupportType.deleteMany();
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return a psychosocial support type by id', async () => {
      const result = await controller.findOne(testType.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testType.id);
      expect(result.name).toBe(testType.name);
    });

    it('should throw NotFoundException when type does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId))
        .rejects
        .toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a psychosocial support type successfully', async () => {
      const updateTypeDto = {
        name: faker.helpers.arrayElement([
          'Spiritual Counseling',
          'Peer Support',
          'Life Skills Training',
          'Rehabilitation Counseling',
          'Trauma-Informed Care'
        ]),
      };

      const result = await controller.update({ user: { sub: testUser.id } }, testType.id, updateTypeDto);

      expect(result).toBeDefined();
      expect(result.id).toBe(testType.id);
      expect(result.name).toBe(updateTypeDto.name);
    });

    it('should throw NotFoundException when updating non-existent type', async () => {
      const nonExistentId = faker.string.uuid();
      const updateTypeDto = {
        name: faker.commerce.productName(),
      };

      await expect(controller.update({ user: { sub: testUser.id } }, nonExistentId, updateTypeDto))
        .rejects
        .toThrow(NotFoundException);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateTypeDto = {
        name: '',
      };

      await expect(controller.update({ user: { sub: testUser.id } }, testType.id, updateTypeDto))
        .rejects
        .toThrow(BadRequestException);
    });
    
    it('should throw BadRequestException when updating with existing name', async () => {
      const createTypeDto = {
        name: faker.commerce.productName(),
      };
      
      const result = await controller.create({ user: { sub: testUser.id } }, createTypeDto);
      
      const updateTypeDto = {
        name: result.name,
      };
      
      await expect(controller.update({ user: { sub: testUser.id } }, testType.id, updateTypeDto))
        .rejects
        .toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete a psychosocial support type successfully', async () => {
      const result = await controller.remove({ user: { sub: testUser.id } }, testType.id);
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the type is not returned in findAll
      const allTypes = await controller.findAll();
      expect(allTypes.find(t => t.id === testType.id)).toBeUndefined();
    });

    it('should throw NotFoundException when deleting non-existent type', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.remove({ user: { sub: testUser.id } }, nonExistentId))
        .rejects
        .toThrow(NotFoundException);
    });
  });
}); 