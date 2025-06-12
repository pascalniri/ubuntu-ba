import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaModule } from '../prisma/prisma.module';
import { UserRole } from '../auth/dto/create-user.dto';
import { faker } from '@faker-js/faker';

describe('AuthService', () => {
  let service: AuthService;
  let prismaService: PrismaService;
  let jwtService: JwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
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

    service = module.get<AuthService>(AuthService);
    prismaService = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);

    // Clean up the database before each test
    await prismaService.passwordReset.deleteMany();
    await prismaService.user.deleteMany();
  });

  afterAll(async () => {
    await prismaService.$disconnect();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should return user and token on successful login', async () => {
      // Create a test user
      const hashedPassword = await bcrypt.hash('password123', 10);
      const user = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: hashedPassword,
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
        include: {
          facility: true,
        },
      });

      const loginDto = {
        email: user.email,
        password: 'password123',
      };

      const result = await service.login(loginDto);
      
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('token_type');
      expect(result).toHaveProperty('expires_in');
      expect(result.access_token).toBe('mockToken');
      expect(jwtService.sign).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if user not found', async () => {
      const loginDto = {
        email: faker.internet.email(),
        password: 'password123',
      };

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password is incorrect', async () => {
      // Create a test user
      const hashedPassword = await bcrypt.hash('correctpassword', 10);
      const email = faker.internet.email();
      await prismaService.user.create({
        data: {
          email: email,
          password: hashedPassword,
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

      const loginDto = {
        email: email,
        password: 'wrongpassword',
      };

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getUsers', () => {
    it('should return paginated users', async () => {
      // Create test users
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
            role: UserRole.Admin,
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
            role: UserRole.Doctor,
            is_active: true,
            is_superuser: false,
            facility_id: facility.id,
          },
        }),
      ]);

      const result = await service.getUsers(1, 10, users[0]);
      
      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
    });

    it('should handle custom page and limit', async () => {
      // Create test users
      const hashedPassword = await bcrypt.hash('password123', 10);
      const users = await Promise.all([
        prismaService.user.create({
          data: {
            email: faker.internet.email(),
            password: hashedPassword,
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
        }),
        prismaService.user.create({
          data: {
            email: faker.internet.email(),
            password: hashedPassword,
            first_name: faker.person.firstName(),
            last_name: faker.person.lastName(),
            phone_number: faker.phone.number(),
            gender: faker.helpers.arrayElement(['Male', 'Female']),
            role: UserRole.Doctor,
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
        }),
      ]);

      const result = await service.getUsers(2, 1, users[0]);
      expect(typeof result).toBe('object');
    });
  });

  describe('requestPasswordReset', () => {
    it('should create reset token for existing user', async () => {
      // Create a test user
      const hashedPassword = await bcrypt.hash('password123', 10);
      const user = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: hashedPassword,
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

      const result = await service.requestPasswordReset({ email: user.email });
      
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('token');

      // Verify reset token was created in database
      const resetToken = await prismaService.passwordReset.findFirst({
        where: { userId: user.id },
      });
      expect(resetToken).toBeDefined();
      expect(resetToken?.token).toBe(result.token);
    });

    it('should return same message for non-existent user (security)', async () => {
      const result = await service.requestPasswordReset({ email: 'nonexistent@example.com' });
      
      expect(result).toHaveProperty('message');
      expect(result.message).toContain('If your email is registered');
    });
  });

  describe('confirmPasswordReset', () => {
    it('should reset password with valid token', async () => {
      // Create a test user
      const hashedPassword = await bcrypt.hash('oldpassword', 10);
      const user = await prismaService.user.create({
        data: {
          email: faker.internet.email(),
          password: hashedPassword,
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

      // Create a reset token
      const resetToken = await prismaService.passwordReset.create({
        data: {
          token: bcrypt.hashSync('validToken', 10),
          userId: user.id,
          expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
        },
      });

      const result = await service.confirmPasswordReset({
        token: resetToken.token,
        new_password: 'newPassword123',
      });

      expect(result).toHaveProperty('message');
      expect(result.message).toContain('successfully');

      // Verify password was updated
      const updatedUser = await prismaService.user.findUnique({
        where: { id: user.id },
      });
      expect(updatedUser).toBeDefined();
      expect(updatedUser?.password).not.toBe(hashedPassword);

      // Verify reset token was deleted
      const deletedToken = await prismaService.passwordReset.findFirst({
        where: { id: resetToken.id },
      });
      expect(deletedToken).toBeNull();
    });

    it('should throw UnauthorizedException for invalid token', async () => {
      await expect(
        service.confirmPasswordReset({
          token: 'invalidToken',
          new_password: 'newPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
}); 