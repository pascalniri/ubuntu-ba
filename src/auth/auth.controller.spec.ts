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

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;
  let prismaService: PrismaService;
  let testUser: any;

  beforeEach(async () => {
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

    // Create a test user
    const hashedPassword = await bcrypt.hash('password123', 10);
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

  describe('login', () => {
    it('should return login response', async () => {
      // Create a test user with hashed password
      const password = 'password123';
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
              type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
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

      await expect(controller.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getUsers', () => {
    it('should return paginated users', async () => {
      // Create additional test users
      const hashedPassword = await bcrypt.hash('password123', 10);
      const facility = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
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

      const result = await controller.getUsers({ user: testUser }, 1, 10);
      expect(typeof result).toBe('object');
    });

    it('should handle custom page and limit', async () => {
      // Create additional test users
      const hashedPassword = await bcrypt.hash('password123', 10);
      const facility = await prismaService.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: faker.helpers.arrayElement(['Hospital', 'Clinic', 'Health Center']),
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

      const result = await controller.getUsers({ user: testUser }, 2, 1);
      expect(typeof result).toBe('object');
    });
  });

  describe('requestPasswordReset', () => {
    it('should return reset token response', async () => {
      const result = await controller.requestPasswordReset({ email: testUser.email });
      
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('token');

      // Verify reset token was created in database
      const resetToken = await prismaService.passwordReset.findFirst({
        where: { userId: testUser.id },
      });
      expect(resetToken).toBeDefined();
      expect(resetToken?.token).toBe(result.token);
    });
  });

  describe('confirmPasswordReset', () => {
    it('should return success message on password reset', async () => {
      // Create a reset token
      const token = faker.string.alphanumeric(32);
      const resetToken = await prismaService.passwordReset.create({
        data: {
          token: token,
          userId: testUser.id,
          expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
        },
      });

      const result = await controller.confirmPasswordReset({
        token: token,
        new_password: 'newPassword123',
      });

      expect(result).toHaveProperty('message');
      expect(result.message).toContain('successfully');

      // Verify password was updated
      const updatedUser = await prismaService.user.findUnique({
        where: { id: testUser.id },
      });
      expect(updatedUser).toBeDefined();
      expect(updatedUser?.password).not.toBe(testUser.password);

      // Verify reset token was deleted
      const deletedToken = await prismaService.passwordReset.findFirst({
        where: { id: resetToken.id },
      });
      expect(deletedToken).toBeNull();
    });

    it('should throw UnauthorizedException for invalid token', async () => {
      await expect(
        controller.confirmPasswordReset({
          token: 'invalidToken',
          new_password: 'newPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
}); 