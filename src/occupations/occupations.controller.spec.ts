import { Test, TestingModule } from '@nestjs/testing';
import { OccupationsController } from './occupations.controller';
import { OccupationsService } from './occupations.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { UserRole } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('OccupationsController', () => {
  let controller: OccupationsController;
  let service: OccupationsService;
  let prisma: PrismaService;
  let testUser: any;
  let testOccupation: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [OccupationsController],
      providers: [OccupationsService],
    }).compile();

    controller = module.get<OccupationsController>(OccupationsController);
    service = module.get<OccupationsService>(OccupationsService);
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

    // Create a test occupation
    testOccupation = await prisma.occupation.create({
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
    it('should create a new occupation successfully', async () => {
      const createOccupationDto = {
        name: faker.person.jobTitle(),
      };

      const result = await controller.create(
        { user: { sub: testUser.id } },
        createOccupationDto,
      );

      expect(result).toBeDefined();
      expect(result.name).toBe(createOccupationDto.name);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const createOccupationDto = {
        name: '',
      };

      await expect(
        controller.create({ user: { sub: testUser.id } }, createOccupationDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when occupation already exists', async () => {
      const createOccupationDto = {
        name: testOccupation.name,
      };

      await expect(
        controller.create({ user: { sub: testUser.id } }, createOccupationDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return an array of occupations', async () => {
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty array when no occupations exist', async () => {
      await prisma.occupation.deleteMany();
      const result = await controller.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return an occupation by id', async () => {
      const result = await controller.findOne(testOccupation.id);
      expect(result).toBeDefined();
      expect(result.id).toBe(testOccupation.id);
      expect(result.name).toBe(testOccupation.name);
    });

    it('should throw NotFoundException when occupation does not exist', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(controller.findOne(nonExistentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update an occupation successfully', async () => {
      const updateOccupationDto = {
        name: faker.person.jobTitle(),
      };

      const result = await controller.update(
        { user: { sub: testUser.id } },
        testOccupation.id,
        updateOccupationDto,
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(testOccupation.id);
      expect(result.name).toBe(updateOccupationDto.name);
    });

    it('should throw NotFoundException when updating non-existent occupation', async () => {
      const nonExistentId = faker.string.uuid();
      const updateOccupationDto = {
        name: faker.person.jobTitle(),
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          nonExistentId,
          updateOccupationDto,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when name is not provided', async () => {
      const updateOccupationDto = {
        name: '',
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          testOccupation.id,
          updateOccupationDto,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when updating with existing name', async () => {
      // Create another occupation first
      const anotherOccupation = await prisma.occupation.create({
        data: {
          name: faker.person.jobTitle(),
        },
      });

      const updateOccupationDto = {
        name: anotherOccupation.name,
      };

      await expect(
        controller.update(
          { user: { sub: testUser.id } },
          testOccupation.id,
          updateOccupationDto,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft delete an occupation successfully', async () => {
      const result = await controller.remove(
        { user: { sub: testUser.id } },
        testOccupation.id,
      );
      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the occupation is not returned in findAll
      const allOccupations = await controller.findAll();
      expect(
        allOccupations.find((o) => o.id === testOccupation.id),
      ).toBeUndefined();
    });

    it('should throw NotFoundException when deleting non-existent occupation', async () => {
      const nonExistentId = faker.string.uuid();
      await expect(
        controller.remove({ user: { sub: testUser.id } }, nonExistentId),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
