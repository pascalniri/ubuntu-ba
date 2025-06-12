import { Test, TestingModule } from '@nestjs/testing';
import { FacilitiesController } from './facilities.controller';
import { FacilitiesService } from './facilities.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../auth/dto/create-user.dto';

describe('FacilitiesController', () => {
  let controller: FacilitiesController;
  let facilitiesService: FacilitiesService;
  let prismaService: PrismaService;
  let testUser: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [FacilitiesController],
      providers: [FacilitiesService],
    }).compile();

    controller = module.get<FacilitiesController>(FacilitiesController);
    facilitiesService = module.get<FacilitiesService>(FacilitiesService);
    prismaService = module.get<PrismaService>(PrismaService);

    // Create a test user
    const hashedPassword = await bcrypt.hash('password123', 10);
    testUser = await prismaService.user.create({
      data: {
        email: faker.internet.email(),
        password: hashedPassword,
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        phone_number: faker.phone.number(),
        gender: faker.helpers.arrayElement(['Male', 'Female', 'Other']),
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
      include: {
        facility: true,
      },
    });
  });

  afterAll(async () => {
    await prismaService.$disconnect();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new facility when user is admin', async () => {
      const createFacilityDto = {
        name: faker.company.name(),
        code: faker.string.alphanumeric(6).toUpperCase(),
        type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
        province: faker.location.state(),
      };

      const result = await controller.create({ user: testUser }, createFacilityDto);
      
      expect(result).toMatchObject(createFacilityDto);
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
      expect(result.updatedAt).toBeDefined();
      expect(result.deletedAt).toBeNull();

      // Verify the facility was actually created in the database
      const createdFacility = await prismaService.facility.findFirst({
        where: { id: result.id },
      });
      expect(createdFacility).toBeDefined();
      expect(createdFacility).toMatchObject(createFacilityDto);
    });

    it('should throw error when non-admin user tries to create facility', async () => {
      // Create a non-admin user
      const nonAdminUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('password123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female', 'Other']),
          role: UserRole.Doctor, // Non-admin role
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

      const createFacilityDto = {
        name: faker.company.name(),
        code: faker.string.alphanumeric(6).toUpperCase(),
        type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
        province: faker.location.state(),
      };

      await expect(
        controller.create({ user: nonAdminUser }, createFacilityDto),
      ).rejects.toThrow('Admin access required');
    });
  });

  describe('findAll', () => {
    it('should return an array of facilities', async () => {
      // Create test facilities
      const facilities = await Promise.all([
        controller.create(
          { user: testUser },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
            province: faker.location.state(),
          },
        ),
        controller.create(
          { user: testUser },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
            province: faker.location.state(),
          },
        ),
      ]);

      const result = await controller.findAll();
      
      expect(Array.isArray(result)).toBe(true);
      // expect(result.length).toBe(3); // Including the test user's facility
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining(facilities[0]),
          expect.objectContaining(facilities[1]),
        ]),
      );
    });
  });

  describe('findOne', () => {
    it('should return a facility by id', async () => {
      const facility = await controller.create(
        { user: testUser },
        {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
          province: faker.location.state(),
        },
      );

      const result = await controller.findOne(facility.id);
      expect(result).toMatchObject(facility);
    });
  });

  describe('update', () => {
    it('should update a facility', async () => {
      const facility = await controller.create(
        { user: testUser },
        {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
          province: faker.location.state(),
        },
      );

      const updateFacilityDto = {
        name: faker.company.name(),
      };

      const result = await controller.update(
        { user: testUser },
        facility.id,
        updateFacilityDto,
      );
      
      expect(result.name).toBe(updateFacilityDto.name);
      expect(result.code).toBe(facility.code);
      expect(result.type).toBe(facility.type);
      expect(result.province).toBe(facility.province);

      // Verify the facility was actually updated in the database
      const updatedFacility = await prismaService.facility.findFirst({
        where: { id: facility.id },
      });
      expect(updatedFacility).toBeDefined();
      expect(updatedFacility?.name).toBe(updateFacilityDto.name);
    });

    it('should throw error when non-admin user tries to update facility', async () => {
      // Create a non-admin user
      const nonAdminUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('password123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female', 'Other']),
          role: UserRole.Doctor, // Non-admin role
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

      const facility = await controller.create(
        { user: testUser },
        {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
          province: faker.location.state(),
        },
      );

      const updateFacilityDto = {
        name: faker.company.name(),
      };

      await expect(
        controller.update({ user: nonAdminUser }, facility.id, updateFacilityDto),
      ).rejects.toThrow('Admin access required');
    });
  });

  describe('remove', () => {
    it('should soft delete a facility', async () => {
      const facility = await controller.create(
        { user: testUser },
        {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
          province: faker.location.state(),
        },
      );

      const result = await controller.remove({ user: testUser }, facility.id);
      
      expect(result.deletedAt).toBeDefined();
      expect(result.deletedAt).not.toBeNull();

      // Verify the facility was actually soft deleted in the database
      const deletedFacility = await prismaService.facility.findFirst({
        where: { id: facility.id },
      });
      expect(deletedFacility).toBeDefined();
      expect(deletedFacility?.deletedAt).not.toBeNull();
    });

    it('should throw error when non-admin user tries to delete facility', async () => {
      // Create a non-admin user
      const nonAdminUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('password123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female', 'Other']),
          role: UserRole.Doctor, // Non-admin role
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

      const facility = await controller.create(
        { user: testUser },
        {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
          province: faker.location.state(),
        },
      );

      await expect(
        controller.remove({ user: nonAdminUser }, facility.id),
      ).rejects.toThrow('Admin access required');
    });
  });

  describe('restore', () => {
    it('should restore a soft deleted facility', async () => {
      const facility = await controller.create(
        { user: testUser },
        {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
          province: faker.location.state(),
        },
      );

      // First soft delete the facility
      await controller.remove({ user: testUser }, facility.id);

      const result = await controller.restore({ user: testUser }, facility.id);
      
      expect(result.deletedAt).toBeNull();

      // Verify the facility was actually restored in the database
      const restoredFacility = await prismaService.facility.findFirst({
        where: { id: facility.id },
      });
      expect(restoredFacility).toBeDefined();
      expect(restoredFacility?.deletedAt).toBeNull();
    });

    it('should throw error when non-admin user tries to restore facility', async () => {
      // Create a non-admin user
      const nonAdminUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('password123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female', 'Other']),
          role: UserRole.Doctor, // Non-admin role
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

      const facility = await controller.create(
        { user: testUser },
        {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
          province: faker.location.state(),
        },
      );

      // First soft delete the facility
      await controller.remove({ user: testUser }, facility.id);

      await expect(
        controller.restore({ user: nonAdminUser }, facility.id),
      ).rejects.toThrow('Admin access required');
    });
  });
}); 