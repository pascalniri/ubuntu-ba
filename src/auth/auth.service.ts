import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from './dto/create-user.dto';
import {
  RequestPasswordResetDto,
  ConfirmPasswordResetDto,
} from './dto/password-reset.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    // TODO: Implement user authentication
    // 1. Find user by email
    // 2. Verify password
    // 3. Generate JWT token
    // 4. Return token and user info
    throw new UnauthorizedException('Not implemented');
  }

  async createUser(createUserDto: CreateUserDto) {
    // TODO: Implement user creation
    // 1. Check if user has admin privileges
    // 2. Generate password if not provided
    // 3. Hash password
    // 4. Create user in database
    // 5. Return created user (without password)
    throw new ForbiddenException('Not implemented');
  }

  async getUsers(page = 1, limit = 10) {
    // TODO: Implement paginated user list
    // 1. Check if user has admin privileges
    // 2. Get paginated users from database
    // 3. Return users (without passwords)
    throw new ForbiddenException('Not implemented');
  }

  async getCurrentUser(userId: string) {
    // TODO: Implement current user profile
    // 1. Get user from database
    // 2. Check if user is active
    // 3. Return user profile (without password)
    throw new UnauthorizedException('Not implemented');
  }

  async requestPasswordReset(requestPasswordResetDto: RequestPasswordResetDto) {
    // TODO: Implement password reset request
    // 1. Find user by email
    // 2. Generate reset token
    // 3. Store token in database with expiration
    // 4. Send reset email
    throw new UnauthorizedException('Not implemented');
  }

  async confirmPasswordReset(confirmPasswordResetDto: ConfirmPasswordResetDto) {
    // TODO: Implement password reset confirmation
    // 1. Verify reset token
    // 2. Check token expiration
    // 3. Hash new password
    // 4. Update user password
    // 5. Invalidate reset token
    throw new UnauthorizedException('Not implemented');
  }
}
