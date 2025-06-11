import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let prismaService: PrismaService;
  let jwtService: JwtService;

  const mockUser = {
    id: '1',
    email: 'test@example.com',
    first_name: 'Test',
    last_name: 'User',
    password: 'hashedPassword',
    phone_number: '1234567890',
    gender: 'Male' as const,
    facility_id: '1',
    role: 'Admin' as const,
    is_active: true,
    is_superuser: false,
    deletedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    facility: {
      id: '1',
      name: 'Test Facility',
      code: 'TEST001',
      type: 'Hospital',
      province: 'Test Province',
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              create: jest.fn(),
              findFirst: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
              count: jest.fn(),
            },
            passwordReset: {
              create: jest.fn(),
              findFirst: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
            verifyAsync: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prismaService = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should return user and token on successful login', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      jest.spyOn(prismaService.user, 'findFirst').mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as any);
      jest.spyOn(jwtService, 'sign').mockReturnValue('mockToken');

      const result = await service.login(loginDto);
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('token_type');
      expect(result).toHaveProperty('expires_in');
      expect(result.access_token).toBe('mockToken');
    });

    it('should throw UnauthorizedException if user not found', async () => {
      const loginDto = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      jest.spyOn(prismaService.user, 'findFirst').mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password is incorrect', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      jest.spyOn(prismaService.user, 'findFirst').mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as any);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getUsers', () => {
    it('should return paginated users', async () => {
      const mockUsers = [mockUser];
      jest.spyOn(prismaService.user, 'findMany').mockResolvedValue(mockUsers);
      jest.spyOn(prismaService.user, 'count').mockResolvedValue(1);

      const result = await service.getUsers(1, 10, mockUser);
      expect(result).toEqual({
        data: mockUsers,
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      });
      expect(prismaService.user.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          first_name: true,
          last_name: true,
          phone_number: true,
          gender: true,
          facility_id: true,
          role: true,
          is_active: true,
          is_superuser: true,
          createdAt: true,
          updatedAt: true,
          facility: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
        },
      });
    });

    it('should handle custom page and limit', async () => {
      const mockUsers = [mockUser];
      jest.spyOn(prismaService.user, 'findMany').mockResolvedValue(mockUsers);
      jest.spyOn(prismaService.user, 'count').mockResolvedValue(1);

      await service.getUsers(2, 5, mockUser);
      expect(prismaService.user.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        skip: 5,
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          first_name: true,
          last_name: true,
          phone_number: true,
          gender: true,
          facility_id: true,
          role: true,
          is_active: true,
          is_superuser: true,
          createdAt: true,
          updatedAt: true,
          facility: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
        },
      });
    });
  });

  describe('requestPasswordReset', () => {
    it('should create reset token for existing user', async () => {
      jest.spyOn(prismaService.user, 'findFirst').mockResolvedValue(mockUser);
      jest.spyOn(prismaService.passwordReset, 'create').mockResolvedValue({
        id: '1',
        token: 'resetToken',
        userId: mockUser.id,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.requestPasswordReset({ email: mockUser.email });
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('token');
    });

    it('should return same message for non-existent user (security)', async () => {
      jest.spyOn(prismaService.user, 'findFirst').mockResolvedValue(null);

      const result = await service.requestPasswordReset({ email: 'nonexistent@example.com' });
      expect(result).toHaveProperty('message');
      expect(result.message).toContain('If your email is registered');
    });
  });

  describe('confirmPasswordReset', () => {
    it('should reset password with valid token', async () => {
      const mockResetRequest = {
        id: '1',
        token: 'validToken',
        userId: mockUser.id,
        expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
        createdAt: new Date(),
        updatedAt: new Date(),
        user: mockUser,
      };

      jest.spyOn(prismaService.passwordReset, 'findFirst').mockResolvedValue(mockResetRequest);
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('newHashedPassword' as any);
      jest.spyOn(prismaService.user, 'update').mockResolvedValue(mockUser);
      jest.spyOn(prismaService.passwordReset, 'delete').mockResolvedValue(mockResetRequest);

      const result = await service.confirmPasswordReset({
        token: 'validToken',
        new_password: 'newPassword123',
      });

      expect(result).toHaveProperty('message');
      expect(result.message).toContain('successfully');
    });

    it('should throw UnauthorizedException for invalid token', async () => {
      jest.spyOn(prismaService.passwordReset, 'findFirst').mockResolvedValue(null);

      await expect(
        service.confirmPasswordReset({
          token: 'invalidToken',
          new_password: 'newPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for expired token', async () => {
      const mockExpiredResetRequest = {
        id: '1',
        token: 'expiredToken',
        userId: mockUser.id,
        expiresAt: new Date(Date.now() - 3600000), // 1 hour ago
        createdAt: new Date(),
        updatedAt: new Date(),
        user: mockUser,
      };

      jest.spyOn(prismaService.passwordReset, 'findFirst').mockResolvedValue(mockExpiredResetRequest);
      jest.spyOn(prismaService.user, 'update').mockRejectedValue(new UnauthorizedException('Token has expired'));

      await expect(
        service.confirmPasswordReset({
          token: 'expiredToken',
          new_password: 'newPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
}); 