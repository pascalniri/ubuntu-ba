import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import * as passport from 'passport';

// Minimal mock JWT strategy so AuthGuard('jwt') works in isolation
class MockJwtStrategy extends (passport.Strategy as any) {
  name = 'jwt';
  authenticate(req: any) {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
      return this.error(new UnauthorizedException('No token provided'));
    }
    const token = auth.substring(7);
    if (token === 'invalid-token') {
      return this.error(new UnauthorizedException('Invalid token'));
    }
    // For test purposes accept any non-invalid token
    this.success({ sub: '123', email: 'test@example.com' });
  }
}

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(async () => {
    passport.use(new MockJwtStrategy());
    const module: TestingModule = await Test.createTestingModule({
      providers: [JwtAuthGuard],
    }).compile();
    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    let mockContext: ExecutionContext;
    let mockRequest: any;
    let mockResponse: any;

    beforeEach(() => {
      mockRequest = { headers: {} };
      mockResponse = { setHeader: jest.fn(), end: jest.fn() };
      mockContext = {
        switchToHttp: () => ({
          getRequest: () => mockRequest,
          getResponse: () => mockResponse,
        }),
      } as unknown as ExecutionContext;
    });

    it('should throw UnauthorizedException when no token is provided', async () => {
      await expect(guard.canActivate(mockContext)).rejects.toThrow(
        'No token provided',
      );
    });

    it('should throw UnauthorizedException when token is not in Bearer format', async () => {
      mockRequest.headers.authorization = 'InvalidFormat token123';
      await expect(guard.canActivate(mockContext)).rejects.toThrow(
        'No token provided',
      );
    });

    it('should throw UnauthorizedException when token is invalid', async () => {
      mockRequest.headers.authorization = 'Bearer invalid-token';
      await expect(guard.canActivate(mockContext)).rejects.toThrow(
        'Invalid token',
      );
    });

    it('should return true and set user when token is valid', async () => {
      mockRequest.headers.authorization = 'Bearer valid-token';
      const result = await guard.canActivate(mockContext);
      expect(result).toBe(true);
      expect(mockRequest.user).toEqual({
        sub: '123',
        email: 'test@example.com',
      });
    });
  });
});
