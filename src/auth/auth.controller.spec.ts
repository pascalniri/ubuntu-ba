import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UnauthorizedException } from '@nestjs/common';
import * as roleHelper from './helpers/role.helper';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { faker } from '@faker-js/faker';
import { CreateUserDto, Gender } from './dto/create-user.dto';
import { UserRole } from '@prisma/client';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;
  let prismaService: PrismaService;
  let testUser: any;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [AuthController],
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mockToken'),
            verifyAsync: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string) => {
              switch (key) {
                case 'JWT_SECRET':
                  return 'test-secret';
                case 'JWT_EXPIRATION':
                  return '3600';
                default:
                  return null;
              }
            }),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    prismaService = module.get<PrismaService>(PrismaService);

    // Create single reusable admin user
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    testUser = await prismaService.user.create({
      data: {
        email: faker.internet.email(),
        password: hashedPassword,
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
  });

  beforeEach(async () => {
    // No cleanup to retain reusable admin user; individual tests create their own additional data.
  });

  afterAll(async () => {
    await prismaService.$disconnect();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should return login response', async () => {
      // Create a test user with hashed password
      const password = 'Admin@123';
      const hashedPassword = await bcrypt.hash(password, 10);

      const testUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: hashedPassword,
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

      const loginDto = {
        email: testUser.email,
        password: password,
      };

      const result = await controller.login(loginDto);

      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('token_type');
      expect(result).toHaveProperty('expires_in');
      expect(result.access_token).toBe('mockToken');
    });

    it('should throw UnauthorizedException on invalid credentials', async () => {
      const loginDto = {
        email: 'nonexistent@example.com',
        password: 'wrongpassword',
      };

      await expect(controller.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('getUsers', () => {
    it('should return paginated users when user is admin', async () => {
      // Create additional test users
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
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

      const users = await Promise.all([
        prismaService.user.create({
          data: {
            email: faker.internet.email(),
            password: hashedPassword,
            first_name: faker.person.firstName(),
            last_name: faker.person.lastName(),
            phone_number: faker.phone.number(),
            gender: faker.helpers.arrayElement(['Male', 'Female']),
            role: 'Admin',
            is_active: true,
            is_superuser: false,
            facility_id: facility.id,
          },
        }),
        prismaService.user.create({
          data: {
            email: faker.internet.email(),
            password: hashedPassword,
            first_name: faker.person.firstName(),
            last_name: faker.person.lastName(),
            phone_number: faker.phone.number(),
            gender: faker.helpers.arrayElement(['Male', 'Female']),
            role: 'Doctor',
            is_active: true,
            is_superuser: false,
            facility_id: facility.id,
          },
        }),
      ]);

      const result = await controller.getUsers(
        {
          user: {
            sub: testUser.id,
            email: testUser.email,
            role: testUser.role,
          },
        },
        1,
        10,
      );

      // Admin users get paginated results
      const paginatedResult = result as { data: any[]; meta: any };
      expect(paginatedResult).toHaveProperty('data');
      expect(paginatedResult).toHaveProperty('meta');
      expect(Array.isArray(paginatedResult.data)).toBe(true);
      expect(paginatedResult.meta).toHaveProperty('total');
      expect(paginatedResult.meta).toHaveProperty('page');
      expect(paginatedResult.meta).toHaveProperty('limit');
      expect(paginatedResult.meta).toHaveProperty('totalPages');
    });

    it('should return current user details when user is not admin', async () => {
      // Create a non-admin user
      const nonAdminUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female']),
          role: 'Doctor', // Non-admin role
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

      const result = await controller.getUsers(
        {
          user: {
            sub: nonAdminUser.id,
            email: nonAdminUser.email,
            role: nonAdminUser.role,
          },
        },
        1,
        10,
      );

      // Non-admin users get their own details
      const userResult = result as any;
      expect(userResult).toBeDefined();
      expect(userResult.id).toBe(nonAdminUser.id);
      expect(userResult.email).toBe(nonAdminUser.email);
      expect(userResult.first_name).toBe(nonAdminUser.first_name);
      expect(userResult.last_name).toBe(nonAdminUser.last_name);
      expect(userResult.phone_number).toBe(nonAdminUser.phone_number);
      expect(userResult.gender).toBe(nonAdminUser.gender);
      expect(userResult.role).toBe(nonAdminUser.role);
      expect(userResult.is_active).toBe(nonAdminUser.is_active);
      expect(userResult.is_superuser).toBe(nonAdminUser.is_superuser);
      expect(userResult.facility_id).toBe(nonAdminUser.facility_id);
    });

    it('should handle pagination parameters correctly for admin users', async () => {
      const result = await controller.getUsers(
        {
          user: {
            sub: testUser.id,
            email: testUser.email,
            role: testUser.role,
          },
        },
        2, // page 2
        1, // limit 1
      );

      const paginatedResult = result as { data: any[]; meta: any };
      expect(paginatedResult).toHaveProperty('data');
      expect(paginatedResult).toHaveProperty('meta');
      expect(paginatedResult.meta.page).toBe(2);
      expect(paginatedResult.meta.limit).toBe(1);
      expect(Array.isArray(paginatedResult.data)).toBe(true);
      expect(paginatedResult.data.length).toBeLessThanOrEqual(1);
    });
  });

  describe('requestPasswordReset', () => {
    it('should return reset token response', async () => {
      // Create a test user with hashed password
      const password = 'Admin@123';
      const hashedPassword = await bcrypt.hash(password, 10);

      const newTestUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: hashedPassword,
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

      const result = await controller.requestPasswordReset({
        email: newTestUser.email,
      });

      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('token');

      // Verify reset token was created in database
      const resetToken = await prismaService.passwordReset.findFirst({
        where: { userId: newTestUser.id },
      });
      expect(resetToken).toBeDefined();
      expect(resetToken?.token).toBe(result.token);
    });
  });

  describe('confirmPasswordReset', () => {
    it('should throw error for invalid reset token', async () => {
      const confirmPasswordResetDto = {
        token: 'invalid-token',
        new_password: 'newPassword123',
      };

      await expect(
        controller.confirmPasswordReset(confirmPasswordResetDto),
      ).rejects.toThrow();
    });

    it('should throw error for expired reset token', async () => {
      // Create an expired reset token
      const expiredToken = await prismaService.passwordReset.create({
        data: {
          userId: testUser.id,
          token: faker.string.alphanumeric(32),
          expires_at: new Date(Date.now() - 3600000), // 1 hour ago
        },
      });

      const confirmPasswordResetDto = {
        token: expiredToken.token,
        new_password: 'newPassword123',
      };

      await expect(
        controller.confirmPasswordReset(confirmPasswordResetDto),
      ).rejects.toThrow();
    });
  });

  describe('softDeleteUser', () => {
    it('should soft delete a user when admin makes the request', async () => {
      // Create a test user to be deleted
      const userToDelete = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female']),
          role: 'Doctor',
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

      const result = await controller.softDeleteUser(
        { user: testUser }, // testUser is admin from beforeEach
        userToDelete.id,
      );

      expect(result).toBeDefined();
      expect(result.deleted_at).not.toBeNull();

      // Verify the user is soft deleted in the database
      const deletedUser = await prismaService.user.findUnique({
        where: { id: userToDelete.id },
      });
      expect(deletedUser?.deleted_at).not.toBeNull();
    });

    it('should throw error when non-admin user tries to soft delete', async () => {
      // Create a non-admin user
      const nonAdminUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female']),
          role: 'Doctor', // Non-admin role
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

      // Create a user to be deleted
      const userToDelete = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female']),
          role: 'Doctor',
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

      await expect(
        controller.softDeleteUser({ user: nonAdminUser }, userToDelete.id),
      ).rejects.toThrow('Admin access required');
    });

    it('should throw error when trying to soft delete non-existent user', async () => {
      const nonExistentUserId = faker.string.uuid();
      await expect(
        controller.softDeleteUser({ user: testUser }, nonExistentUserId),
      ).rejects.toThrow();
    });
  });

  describe('restoreUser', () => {
    it('should restore a soft-deleted user when admin makes the request', async () => {
      // First create and soft-delete a user
      const userToRestore = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female']),
          role: 'Doctor',
          is_active: false,
          is_superuser: false,
          deleted_at: new Date(),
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

      const result = await controller.restoreUser(
        { user: testUser }, // testUser is admin from beforeEach
        userToRestore.id,
      );

      expect(result).toBeDefined();
      expect(result.deleted_at).toBeNull();
      expect(result.is_active).toBe(true);

      // Verify the user is restored in the database
      const restoredUser = await prismaService.user.findUnique({
        where: { id: userToRestore.id },
      });
      expect(restoredUser?.deleted_at).toBeNull();
      expect(restoredUser?.is_active).toBe(true);
    });

    it('should throw error when non-admin user tries to restore', async () => {
      // Create a non-admin user
      const nonAdminUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female']),
          role: 'Doctor', // Non-admin role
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

      // Create a soft-deleted user to restore
      const userToRestore = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female']),
          role: 'Doctor',
          is_active: false,
          is_superuser: false,
          deleted_at: new Date(),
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

      await expect(
        controller.restoreUser({ user: nonAdminUser }, userToRestore.id),
      ).rejects.toThrow('Admin access required');
    });

    it('should throw error when trying to restore non-existent user', async () => {
      const nonExistentUserId = faker.string.uuid();
      await expect(
        controller.restoreUser({ user: testUser }, nonExistentUserId),
      ).rejects.toThrow();
    });

    it('should throw error when trying to restore already active user', async () => {
      // Create an active user
      const activeUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female']),
          role: 'Doctor',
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

      await expect(
        controller.restoreUser({ user: testUser }, activeUser.id),
      ).rejects.toThrow();
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user details when authenticated', async () => {
      const newUser = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: await bcrypt.hash('Admin@123', 10),
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement(['Male', 'Female']),
          role: 'Doctor',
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

      const result = await controller.getCurrentUser({
        user: {
          sub: newUser.id,
          email: newUser.email,
          role: newUser.role,
        },
      });

      expect(result).toBeDefined();
      expect(result?.id).toBe(newUser.id);
      expect(result?.email).toBe(newUser.email);
      expect(result?.first_name).toBe(newUser.first_name);
      expect(result?.last_name).toBe(newUser.last_name);
      expect(result?.phone_number).toBe(newUser.phone_number);
      expect(result?.gender).toBe(newUser.gender);
      expect(result?.role).toBe(newUser.role);
    });

    it('should throw error when user is not authenticated', async () => {
      await expect(controller.getCurrentUser({ user: null })).rejects.toThrow();
    });
  });

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      // Create a facility first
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

      const createUserDto: CreateUserDto = {
        email: faker.internet.email(),
        password: 'Admin@123',
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        phone_number: faker.phone.number(),
        gender: faker.helpers.arrayElement([Gender.Male, Gender.Female]),
        facility_id: facility.id,
        role: UserRole.Doctor,
      };

      const result = await controller.createUser(createUserDto);

      expect(result).toBeDefined();
      expect(result.email).toBe(createUserDto.email);
      expect(result.first_name).toBe(createUserDto.first_name);
      expect(result.last_name).toBe(createUserDto.last_name);
      expect(result.phone_number).toBe(createUserDto.phone_number);
      expect(result.gender).toBe(createUserDto.gender);
      expect(result.facility_id).toBe(createUserDto.facility_id);
      expect(result.role).toBe(createUserDto.role);
      expect(result.is_active).toBe(true);
      expect(result.is_superuser).toBe(false);

      // Verify user was created in database
      const createdUser = await prismaService.user.findUnique({
        where: { id: result.id },
      });
      expect(createdUser).toBeDefined();
      expect(createdUser?.email).toBe(createUserDto.email);
      expect(createdUser?.password).toBeDefined();
      expect(createdUser?.password.length).toBeGreaterThan(0);
    });

    it('should create user with auto-generated password when not provided', async () => {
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

      const createUserDto: CreateUserDto = {
        email: faker.internet.email(),
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        phone_number: faker.phone.number(),
        gender: faker.helpers.arrayElement([Gender.Male, Gender.Female]),
        facility_id: facility.id,
        role: UserRole.Doctor,
      };

      const result = await controller.createUser(createUserDto);

      expect(result).toBeDefined();
      expect(result.email).toBe(createUserDto.email);

      // Verify user was created with a password
      const createdUser = await prismaService.user.findUnique({
        where: { id: result.id },
      });
      expect(createdUser?.password).toBeDefined();
      expect(createdUser?.password.length).toBeGreaterThan(0);
    });

    it('should throw error when creating user with existing email', async () => {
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

      const email = faker.internet.email();

      // Create first user
      await controller.createUser({
        email,
        password: 'Admin@123',
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        phone_number: faker.phone.number(),
        gender: faker.helpers.arrayElement([Gender.Male, Gender.Female]),
        facility_id: facility.id,
        role: UserRole.Doctor,
      } as CreateUserDto);

      // Try to create second user with same email
      await expect(
        controller.createUser({
          email,
          password: 'Admin@123',
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement([Gender.Male, Gender.Female]),
          facility_id: facility.id,
          role: UserRole.Doctor,
        } as CreateUserDto),
      ).rejects.toThrow();
    });

    it('should throw error when creating user with non-existent facility', async () => {
      const nonExistentFacilityId = faker.string.uuid();

      await expect(
        controller.createUser({
          email: faker.internet.email(),
          password: 'Admin@123',
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement([Gender.Male, Gender.Female]),
          facility_id: nonExistentFacilityId,
          role: UserRole.Doctor,
        } as CreateUserDto),
      ).rejects.toThrow('Facility not found');
    });

    it('should throw error when creating user with invalid role', async () => {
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

      await expect(
        controller.createUser({
          email: faker.internet.email(),
          password: 'Admin@123',
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          phone_number: faker.phone.number(),
          gender: faker.helpers.arrayElement([Gender.Male, Gender.Female]),
          facility_id: facility.id,
          role: 'InvalidRole' as any,
        } as CreateUserDto),
      ).rejects.toThrow();
    });
  });
});
