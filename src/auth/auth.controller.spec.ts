import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UnauthorizedException } from '@nestjs/common';
import * as roleHelper from './helpers/role.helper';

jest.mock('./helpers/role.helper', () => ({
  isAdmin: jest.fn().mockReturnValue(true),
}));

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockUser = {
    id: '1',
    email: 'test@example.com',
    first_name: 'Test',
    last_name: 'User',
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

  const mockRequest = {
    user: mockUser,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            login: jest.fn(),
            getUsers: jest.fn(),
            requestPasswordReset: jest.fn(),
            confirmPasswordReset: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should return login response', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockResponse = {
        access_token: 'mockToken',
        token_type: 'Bearer',
        expires_in: 3600,
      };

      jest.spyOn(authService, 'login').mockResolvedValue(mockResponse);

      const result = await controller.login(loginDto);
      expect(result).toEqual(mockResponse);
      expect(authService.login).toHaveBeenCalledWith(loginDto);
    });

    it('should throw UnauthorizedException on invalid credentials', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      jest.spyOn(authService, 'login').mockRejectedValue(new UnauthorizedException());

      await expect(controller.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getUsers', () => {
    it('should return paginated users', async () => {
      const mockResponse = {
        data: [mockUser],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      };

      jest.spyOn(authService, 'getUsers').mockResolvedValue(mockResponse);

      const result = await controller.getUsers(mockRequest, 1, 10);
      expect(result).toEqual(mockResponse);
      expect(authService.getUsers).toHaveBeenCalledWith(1, 10, mockUser);
    });

    it('should handle custom page and limit', async () => {
      const mockResponse = {
        data: [mockUser],
        meta: {
          total: 1,
          page: 2,
          limit: 5,
          totalPages: 1,
        },
      };

      jest.spyOn(authService, 'getUsers').mockResolvedValue(mockResponse);

      await controller.getUsers(mockRequest, 2, 5);
      expect(authService.getUsers).toHaveBeenCalledWith(2, 5, mockUser);
    });
  });

  describe('requestPasswordReset', () => {
    it('should return reset token response', async () => {
      const mockResponse = {
        message: 'If your email is registered, you will receive a password reset link.',
        token: 'resetToken',
      };

      jest.spyOn(authService, 'requestPasswordReset').mockResolvedValue(mockResponse);

      const result = await controller.requestPasswordReset({ email: 'test@example.com' });
      expect(result).toEqual(mockResponse);
      expect(authService.requestPasswordReset).toHaveBeenCalledWith({ email: 'test@example.com' });
    });
  });

  describe('confirmPasswordReset', () => {
    it('should return success message on password reset', async () => {
      const mockResponse = {
        message: 'Password has been reset successfully.',
      };

      jest.spyOn(authService, 'confirmPasswordReset').mockResolvedValue(mockResponse);

      const result = await controller.confirmPasswordReset({
        token: 'validToken',
        new_password: 'newPassword123',
      });

      expect(result).toEqual(mockResponse);
      expect(authService.confirmPasswordReset).toHaveBeenCalledWith({
        token: 'validToken',
        new_password: 'newPassword123',
      });
    });

    it('should throw UnauthorizedException for invalid token', async () => {
      jest.spyOn(authService, 'confirmPasswordReset').mockRejectedValue(new UnauthorizedException());

      await expect(
        controller.confirmPasswordReset({
          token: 'invalidToken',
          new_password: 'newPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
}); 