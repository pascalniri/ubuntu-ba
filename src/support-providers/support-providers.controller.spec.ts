import { Test, TestingModule } from '@nestjs/testing';
import { SupportProvidersController } from './support-providers.controller';
import { SupportProvidersService } from './support-providers.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '../auth/dto/create-user.dto';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('SupportProvidersController', () => {
  let controller: SupportProvidersController;
  let service: SupportProvidersService;
  let prisma: PrismaService;
  let testUser: any;
  let testProvider: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [SupportProvidersController],
      providers: [SupportProvidersService],
    }).compile();

    controller = module.get<SupportProvidersController>(SupportProvidersController);
    service = module.get<SupportProvidersService>(SupportProvidersService);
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

    // Create a test support provider
    testProvider = await prisma.supportProvider.create({
      data: {
        name: faker.person.jobTitle(),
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
    it('should create a new support provider successfully', async () => {
      const createProviderDto = {
        name: faker.person.jobTitle(),
      };

      const result = await controller.create({ user: { sub: testUser.id } }, createProviderDto);

      expect(result).toBeDefined();
      expect(result.name).toBe(createProviderDto.name);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const createProviderDto = {
        name: '',
      };

      await expect(controller.create({ user: { sub: testUser.id } }, createProviderDto))
        .rejects
        .toThrow(BadRequestException);
    });

    it('should throw BadRequestException when provider already exists', async () => {
      const createProviderDto = {
        name: testProvider.name,
      };

      await expect(controller.create({ user: { sub: testUser.id } }, createProviderDto))
        .rejects
        .toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return an array of support providers', async () => {
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty array when no providers exist', async () => {
      await prisma.supportProvider.deleteMany();
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return a support provider by id', async () => {
      const result = await controller.findOne(testProvider.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testProvider.id);
      expect(result.name).toBe(testProvider.name);
    });

    it('should throw NotFoundException when provider does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId))
        .rejects
        .toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a support provider successfully', async () => {
      const updateProviderDto = {
        name: faker.person.jobTitle(),
      };

      const result = await controller.update({ user: { sub: testUser.id } }, testProvider.id, updateProviderDto);

      expect(result).toBeDefined();
      expect(result.id).toBe(testProvider.id);
      expect(result.name).toBe(updateProviderDto.name);
    });

    it('should throw NotFoundException when updating non-existent provider', async () => {
      const nonExistentId = faker.string.uuid();
      const updateProviderDto = {
        name: faker.person.jobTitle(),
      };

      await expect(controller.update({ user: { sub: testUser.id } }, nonExistentId, updateProviderDto))
        .rejects
        .toThrow(NotFoundException);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateProviderDto = {
        name: '',
      };

      await expect(controller.update({ user: { sub: testUser.id } }, testProvider.id, updateProviderDto))
        .rejects
        .toThrow(BadRequestException);
    });
    
    it('should throw BadRequestException when updating with existing name', async () => {
      const createProviderDto = {
        name: faker.person.jobTitle(),
      };
      
      const result = await controller.create({ user: { sub: testUser.id } }, createProviderDto);
      
      const updateProviderDto = {
        name: result.name,
      };
      
      await expect(controller.update({ user: { sub: testUser.id } }, testProvider.id, updateProviderDto))
        .rejects
        .toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete a support provider successfully', async () => {
      const result = await controller.remove({ user: { sub: testUser.id } }, testProvider.id);
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the provider is not returned in findAll
      const allProviders = await controller.findAll();
      expect(allProviders.find(p => p.id === testProvider.id)).toBeUndefined();
    });

    it('should throw NotFoundException when deleting non-existent provider', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.remove({ user: { sub: testUser.id } }, nonExistentId))
        .rejects
        .toThrow(NotFoundException);
    });
  });
}); 