import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from './dto/create-user.dto';
import {
  RequestPasswordResetDto,
  ConfirmPasswordResetDto,
} from './dto/password-reset.dto';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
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
    const user = await this.prisma.user.findFirst({
      where: {
        email: requestPasswordResetDto.email,
        deletedAt: null,
      },
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return { message: 'If your email is registered, you will receive a password reset link' };
    }

    const resetToken = randomBytes(32).toString('hex');
    const tokenExpiry = new Date();
    tokenExpiry.setHours(tokenExpiry.getHours() + 1); // Token valid for 1 hour

    await this.prisma.passwordReset.create({
      data: {
        token: resetToken,
        userId: user.id,
        expiresAt: tokenExpiry,
      },
    });

    // TODO: Implement email sending functionality
    // 1. Set up @nestjs-modules/mailer
    // 2. Create email templates for password reset
    // 3. Configure SMTP settings in environment variables
    // 4. Send email with reset link
    // Example:
    // await this.mailerService.sendMail({
    //   to: user.email,
    //   subject: 'Password Reset Request',
    //   template: 'password-reset',
    //   context: {
    //     name: user.first_name,
    //     resetUrl: `${this.configService.get('FRONTEND_URL')}/reset-password?token=${resetToken}`,
    //   },
    // });

    // TODO: Remove token from response once email functionality is implemented
    return { 
      message: 'Password reset token generated',
      token: resetToken // TODO:Remove this in production after implementing email
    };
  }

  async confirmPasswordReset(confirmPasswordResetDto: ConfirmPasswordResetDto) {
    const resetRequest = await this.prisma.passwordReset.findFirst({
      where: {
        token: confirmPasswordResetDto.token,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        user: true,
      },
    });

    if (!resetRequest) {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    const hashedPassword = await bcrypt.hash(confirmPasswordResetDto.new_password, 10);
    await this.prisma.user.update({
      where: { id: resetRequest.userId },
      data: { password: hashedPassword },
    });

    await this.prisma.passwordReset.delete({
      where: { id: resetRequest.id },
    });

    // TODO: Send confirmation email after password reset
    // Example:
    // await this.mailerService.sendMail({
    //   to: resetRequest.user.email,
    //   subject: 'Password Reset Successful',
    //   template: 'password-reset-confirmation',
    //   context: {
    //     name: resetRequest.user.first_name,
    //   },
    // });

    return { message: 'Password has been reset successfully' };
  }
}
