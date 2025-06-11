import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from './dto/create-user.dto';
import {
  RequestPasswordResetDto,
  ConfirmPasswordResetDto,
} from './dto/password-reset.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: loginDto.email,
        deletedAt: null,
      },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = this.jwtService.sign(payload);

    return {
      access_token: token,
      token_type: 'Bearer',
      expires_in: 3600,
    };
  }

  async createUser(createUserDto: CreateUserDto) {
    const existing = await this.prisma.user.findFirst({
      where: {
        email: createUserDto.email,
        deletedAt: null,
      },
    });
    if (existing) {
      throw new ConflictException(
        `User with email ${createUserDto.email} already exists`,
      );
    }

    const facility = await this.prisma.facility.findFirst({
      where: {
        id: createUserDto.facility_id,
        deletedAt: null,
      },
    });
    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    let password = createUserDto.password;
    if (!password) {
      password = Math.random().toString(36).slice(-8); // simple random password
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: createUserDto.email,
        password: hashedPassword,
        first_name: createUserDto.first_name,
        last_name: createUserDto.last_name,
        phone_number: createUserDto.phone_number,
        gender: createUserDto.gender,
        facility_id: createUserDto.facility_id,
        role: createUserDto.role,
      },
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
      },
    });

    return user;
  }

  async getUsers(
    page: string | number = 1,
    limit: string | number = 10,
    user: any,
  ) {
    const pageNumber = typeof page === 'string' ? parseInt(page, 10) : page;
    if (isNaN(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('Invalid page number');
    }

    const limitNumber = typeof limit === 'string' ? parseInt(limit, 10) : limit;
    if (isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      throw new BadRequestException('Invalid limit. Must be between 1 and 100');
    }

    const skip = (pageNumber - 1) * limitNumber;
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: {
          deletedAt: null,
        },
        skip,
        take: limitNumber,
        select: {
          id: true,
          email: true,
          first_name: true,
          last_name: true,
          phone_number: true,
          gender: true,
          facility_id: true,
          facility: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
          role: true,
          is_active: true,
          is_superuser: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.user.count({
        where: {
          deletedAt: null,
        },
      }),
    ]);

    return {
      data: users,
      meta: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
      },
    };
  }

  async getCurrentUser(user: any) {
    const dbUser = await this.prisma.user.findFirst({
      where: {
        id: user.sub,
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        phone_number: true,
        gender: true,
        facility_id: true,
        facility: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
        role: true,
        is_active: true,
        is_superuser: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!dbUser) {
      throw new UnauthorizedException('User not found');
    }

    if (!dbUser.is_active) {
      throw new UnauthorizedException('User is not active');
    }

    return dbUser;
  }

  async softDeleteUser(id: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        is_active: false,
      },
    });
  }

  async restoreUser(id: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: { not: null },
      },
    });

    if (!user) {
      throw new NotFoundException(`No deleted user found with ID ${id}`);
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: null,
        is_active: true,
      },
    });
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
