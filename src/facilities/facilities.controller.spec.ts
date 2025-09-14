import { Test, TestingModule } from '@nestjs/testing';
import { FacilitiesController } from './facilities.controller';
import { FacilitiesService } from './facilities.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcrypt';
import { UserRole } from '@prisma/client';

describe('FacilitiesController', () => {
  let controller: FacilitiesController;
  let facilitiesService: FacilitiesService;
  let prismaService: PrismaService;
  let testUser: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [FacilitiesController],
      providers: [FacilitiesService],
    }).compile();

    controller = module.get<FacilitiesController>(FacilitiesController);
    facilitiesService = module.get<FacilitiesService>(FacilitiesService);
    prismaService = module.get<PrismaService>(PrismaService);

    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    testUser = await prismaService.user.create({
      data: {
        email: faker.internet.email(),
        password: hashedPassword,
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
      include: { facility: true },
    });
  });

  beforeEach(async () => {
    // No per-test module creation to reduce DB connections.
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
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      };

      const result = await controller.create(
        { user: testUser },
        createFacilityDto,
      );

      expect(result).toMatchObject(createFacilityDto);
      expect(result.id).toBeDefined();
      expect(result.created_at).toBeDefined();
      expect(result.updated_at).toBeDefined();
      expect(result.deleted_at).toBeNull();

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
          password: await bcrypt.hash('Admin@123', 10),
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

      const createFacilityDto = {
        name: faker.company.name(),
        code: faker.string.alphanumeric(6).toUpperCase(),
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      };

      await expect(
        controller.create({ user: nonAdminUser }, createFacilityDto),
      ).rejects.toThrow('Admin access required');
    });

    it('should throw ConflictException when creating facility with existing code', async () => {
      // Create a facility first
      const existingFacility = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      });

      // Try to create another facility with the same code
      const createFacilityDto = {
        name: faker.company.name(),
        code: existingFacility.code,
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      };

      await expect(
        controller.create({ user: testUser }, createFacilityDto),
      ).rejects.toThrow(
        `Facility with code ${existingFacility.code} already exists`,
      );
    });

    it('should throw ConflictException when creating facility with code of a deleted facility', async () => {
      // Create and soft delete a facility
      const deletedFacility = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      });

      await prismaService.facility.update({
        where: { id: deletedFacility.id },
        data: { deleted_at: new Date() },
      });

      // Try to create a new facility with the deleted facility's code
      const createFacilityDto = {
        name: faker.company.name(),
        code: deletedFacility.code,
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      };

      await expect(
        controller.create({ user: testUser }, createFacilityDto),
      ).rejects.toThrow(
        `A facility with code ${deletedFacility.code} was previously deleted. Please use a different code or restore the existing facility.`,
      );
    });

    it('should allow creating facility with unique code', async () => {
      const createFacilityDto = {
        name: faker.company.name(),
        code: faker.string.alphanumeric(6).toUpperCase(),
        type: faker.helpers.arrayElement([
          'Hospital',
          'Clinic',
          'Health Center',
        ]),
        province: faker.location.state(),
      };

      const result = await controller.create(
        { user: testUser },
        createFacilityDto,
      );

      expect(result).toMatchObject(createFacilityDto);
      expect(result.id).toBeDefined();
      expect(result.created_at).toBeDefined();
      expect(result.updated_at).toBeDefined();
      expect(result.deleted_at).toBeNull();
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
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
        ),
        controller.create(
          { user: testUser },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
        ),
      ]);

      const result = await controller.findAll({ user: testUser });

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
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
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
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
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
          password: await bcrypt.hash('Admin@123', 10),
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

      const facility = await controller.create(
        { user: testUser },
        {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      );

      const updateFacilityDto = {
        name: faker.company.name(),
      };

      await expect(
        controller.update(
          { user: nonAdminUser },
          facility.id,
          updateFacilityDto,
        ),
      ).rejects.toThrow('Admin access required');
    });

    it('should throw ConflictException when updating facility with existing code', async () => {
      // Create two facilities
      const facility1 = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      });

      const facility2 = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      });

      // Try to update facility1 with facility2's code
      await expect(
        controller.update({ user: testUser }, facility1.id, {
          code: facility2.code,
        }),
      ).rejects.toThrow(`Facility with code ${facility2.code} already exists`);
    });

    it('should throw ConflictException when updating facility with code of a deleted facility', async () => {
      // Create a facility
      const facility = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      });

      // Soft delete the facility
      await prismaService.facility.update({
        where: { id: facility.id },
        data: { deleted_at: new Date() },
      });

      // Create another facility
      const newFacility = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      });

      // Try to update newFacility with the deleted facility's code
      await expect(
        controller.update({ user: testUser }, newFacility.id, {
          code: facility.code,
        }),
      ).rejects.toThrow(
        `A facility with code ${facility.code} was previously deleted. Please use a different code or restore the existing facility.`,
      );
    });

    it('should allow updating facility with its own code', async () => {
      // Create a facility
      const facility = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      });

      // Update the facility with its own code
      const result = await controller.update({ user: testUser }, facility.id, {
        code: facility.code,
      });

      expect(result.code).toBe(facility.code);
    });
  });

  describe('remove', () => {
    it('should throw ConflictException when deleting facility with associated users', async () => {
      // Create a facility
      const facility = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      });

      // Create a user associated with the facility
      await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female', 'Other']),
          role: UserRole.Doctor,
          facility_id: facility.id,
        },
      });

      // Try to delete the facility
      await expect(
        controller.remove({ user: testUser }, facility.id),
      ).rejects.toThrow('Cannot delete facility with associated users');
    });

    it('should successfully delete facility without associated users', async () => {
      // Create a facility
      const facility = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      });

      // Delete the facility
      const result = await controller.remove({ user: testUser }, facility.id);

      // Verify the facility is soft deleted
      expect(result.deleted_at).toBeDefined();

      // Verify the facility still exists in the database but is marked as deleted
      const deletedFacility = await prismaService.facility.findUnique({
        where: { id: facility.id },
      });
      expect(deletedFacility).toBeDefined();
      expect(deletedFacility?.deleted_at).toBeDefined();
    });

    it('should throw error when non-admin user tries to delete facility', async () => {
      // Create a non-admin user
      const nonAdminUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female', 'Other']),
          role: UserRole.Doctor, // Non-admin role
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
        include: {
          facility: true,
        },
      });

      // Try to delete the facility
      // Guard against potential null (TypeScript relation optionality)
      expect(nonAdminUser.facility).toBeDefined();
      await expect(
        controller.remove({ user: nonAdminUser }, nonAdminUser.facility!.id),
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
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
          province: faker.location.state(),
        },
      );

      // First soft delete the facility
      await controller.remove({ user: testUser }, facility.id);

      const result = await controller.restore({ user: testUser }, facility.id);

      expect(result.deleted_at).toBeNull();

      // Verify the facility was actually restored in the database
      const restoredFacility = await prismaService.facility.findFirst({
        where: { id: facility.id },
      });
      expect(restoredFacility).toBeDefined();
      expect(restoredFacility?.deleted_at).toBeNull();
    });

    it('should throw error when non-admin user tries to restore facility', async () => {
      // Create a non-admin user
      const nonAdminUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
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

      const facility = await controller.create(
        { user: testUser },
        {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement([
            'Hospital',
            'Clinic',
            'Health Center',
          ]),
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
