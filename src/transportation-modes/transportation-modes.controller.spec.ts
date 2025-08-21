import { Test, TestingModule } from '@nestjs/testing';
import { TransportationModesController } from './transportation-modes.controller';
import { TransportationModesService } from './transportation-modes.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('TransportationModesController', () => {
  let controller: TransportationModesController;
  let service: TransportationModesService;
  let prisma: PrismaService;
  let testUser: any;
  let testMode: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [TransportationModesController],
      providers: [TransportationModesService],
    }).compile();

    controller = module.get<TransportationModesController>(
      TransportationModesController,
    );
    service = module.get<TransportationModesService>(
      TransportationModesService,
    );
    prisma = module.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    // Clear only transportation modes to avoid FK issues with seeded superuser & patients.
    // DO NOT mass delete users/facilities because seeded data (e.g., Patient.createdBy) references them.
    await prisma.transportationMode.deleteMany({});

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

    // Create a test transportation mode
    testMode = await prisma.transportationMode.create({
      data: {
        name: faker.commerce.productName(),
      },
    });
  });
  afterAll(async () => {
    if (prisma) {
      await prisma.$disconnect();
    }
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new transportation mode successfully', async () => {
      const createModeDto = {
        name: faker.helpers.arrayElement([
          'Ambulance',
          'Private Vehicle',
          'Public Transport',
          'Motorcycle',
          'Bicycle',
        ]),
      };

      const result = await controller.create(
        { user: { sub: testUser.id } },
        createModeDto,
      );

      expect(result).toBeDefined();
      expect(result.name).toBe(createModeDto.name);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const createModeDto = {
        name: '',
      };

      await expect(
        controller.create({ user: { sub: testUser.id } }, createModeDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when mode already exists', async () => {
      const createModeDto = {
        name: testMode.name,
      };

      await expect(
        controller.create({ user: { sub: testUser.id } }, createModeDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return an array of transportation modes', async () => {
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty array when no modes exist', async () => {
      await prisma.transportationMode.deleteMany();
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return a transportation mode by id', async () => {
      const result = await controller.findOne(testMode.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testMode.id);
      expect(result.name).toBe(testMode.name);
    });

    it('should throw NotFoundException when mode does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a transportation mode successfully', async () => {
      const updateModeDto = {
        name: faker.commerce.productName(),
      };

      const result = await controller.update(
        { user: { sub: testUser.id } },
        testMode.id,
        updateModeDto,
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(testMode.id);
      expect(result.name).toBe(updateModeDto.name);
    });

    it('should throw NotFoundException when updating non-existent mode', async () => {
      const nonExistentId = faker.string.uuid();
      const updateModeDto = {
        name: faker.commerce.productName(),
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          nonExistentId,
          updateModeDto,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateModeDto = {
        name: '',
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          testMode.id,
          updateModeDto,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when updating with existing name', async () => {
      // Create another mode first
      const anotherMode = await prisma.transportationMode.create({
        data: {
          name: faker.commerce.productName(),
        },
      });

      const updateModeDto = {
        name: anotherMode.name,
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          testMode.id,
          updateModeDto,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete a transportation mode successfully', async () => {
      const result = await controller.remove(
        { user: { sub: testUser.id } },
        testMode.id,
      );
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the mode is not returned in findAll
      const allModes = await controller.findAll();
      expect(allModes.find((m) => m.id === testMode.id)).toBeUndefined();
    });

    it('should throw NotFoundException when deleting non-existent mode', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(
        controller.remove({ user: { sub: testUser.id } }, nonExistentId),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
