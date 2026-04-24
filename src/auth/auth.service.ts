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
import { UpdateUserDto } from './dto/update-user.dto';
import {
  RequestPasswordResetDto,
  ConfirmPasswordResetDto,
} from './dto/password-reset.dto';
import { TwoFactorService } from '../two-factor-auth/two-factor.service';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private twoFactorService: TwoFactorService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: loginDto.email,
        deleted_at: null,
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

    // Check if 2FA is enabled
    if (user.two_factor_enabled) {
      if (!loginDto.twoFactorCode) {
        return {
          requiresTwoFactor: true,
          userId: user.id,
          hasAuthenticatorApp: !!user.two_factor_secret,
          message:
            'Two-factor authentication required. Please choose your verification method.',
        };
      }

      // Verify 2FA code using login-specific verification
      const isValidCode = await this.twoFactorService.verifyLoginCode(
        user.id,
        loginDto.twoFactorCode,
      );
      if (!isValidCode) {
        throw new UnauthorizedException(
          'Invalid two-factor authentication code',
        );
      }
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      facility_id: user.facility_id,
      twoFactorVerified: user.two_factor_enabled ? true : undefined,
    };

    const token = this.jwtService.sign(payload);

    return {
      access_token: token,
      token_type: 'Bearer',
      expires_in: 604800,
    };
  }

  // This method handles the second step of login when 2FA is required
  async secondLogin(email: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        email,
        deleted_at: null,
      },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.two_factor_enabled) {
      await this.twoFactorService.sendEmailVerificationCode(
        user.id,
        'EMAIL_VERIFICATION',
      );

      return {
        success: true,
        twoFactorRequired: true,
        message: 'Verification code sent to your email',
      };
    }

    // If no 2FA, just continue login
    return {
      success: true,
      twoFactorRequired: false,
      message: 'Login successful, no 2FA required',
    };
  }

  async createUser(createUserDto: CreateUserDto) {
    const existing = await this.prisma.user.findFirst({
      where: {
        email: createUserDto.email,
        deleted_at: null,
      },
    });
    if (existing) {
      throw new ConflictException(
        `User with email ${createUserDto.email} already exists`,
      );
    }

    // Only check facility if role is not Admin or DataAnalyst
    if (
      createUserDto.role !== 'Admin' &&
      createUserDto.role !== 'DataAnalyst'
    ) {
      const facility = await this.prisma.facility.findFirst({
        where: {
          id: createUserDto.facility_id,
          deleted_at: null,
        },
      });
      if (!facility) {
        throw new NotFoundException('Facility not found');
      }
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
        facility_id:
          createUserDto.role === 'Admin' || createUserDto.role === 'DataAnalyst'
            ? null
            : createUserDto.facility_id,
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
        created_at: true,
        updated_at: true,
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
    const limitNumber = typeof limit === 'string' ? parseInt(limit, 10) : limit;

    const skip = (pageNumber - 1) * limitNumber;
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: {
          deleted_at: null,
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
          created_at: true,
          updated_at: true,
        },
        orderBy: {
          created_at: 'desc',
        },
      }),
      this.prisma.user.count({
        where: {
          deleted_at: null,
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
        deleted_at: null,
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
        created_at: true,
        updated_at: true,
      },
    });

    return dbUser;
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deleted_at: null,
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
        created_at: true,
        updated_at: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!existingUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
      const duplicate = await this.prisma.user.findFirst({
        where: {
          email: updateUserDto.email,
          deleted_at: null,
          id: { not: id },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          `User with email ${updateUserDto.email} already exists`,
        );
      }
    }

    const nextRole = updateUserDto.role ?? existingUser.role;
    const requiresFacility = nextRole !== 'Admin' && nextRole !== 'DataAnalyst';

    if (requiresFacility) {
      const nextFacilityId = updateUserDto.facility_id ?? existingUser.facility_id;

      if (!nextFacilityId) {
        throw new BadRequestException(
          'Facility is required for non-admin and non-data analyst users',
        );
      }

      const facility = await this.prisma.facility.findFirst({
        where: {
          id: nextFacilityId,
          deleted_at: null,
        },
      });

      if (!facility) {
        throw new NotFoundException('Facility not found');
      }
    }

    let hashedPassword: string | undefined;
    if (updateUserDto.password) {
      hashedPassword = await bcrypt.hash(updateUserDto.password, 10);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        email: updateUserDto.email,
        password: hashedPassword,
        first_name: updateUserDto.first_name,
        last_name: updateUserDto.last_name,
        phone_number: updateUserDto.phone_number,
        gender: updateUserDto.gender,
        role: updateUserDto.role,
        facility_id: requiresFacility
          ? (updateUserDto.facility_id ?? existingUser.facility_id)
          : null,
        is_active: updateUserDto.is_active,
        is_superuser: updateUserDto.is_superuser,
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
        created_at: true,
        updated_at: true,
      },
    });

    return updatedUser;
  }

  async softDeleteUser(id: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        deleted_at: new Date(),
        is_active: false,
      },
    });
  }

  async restoreUser(id: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        deleted_at: { not: null },
      },
    });

    if (!user) {
      throw new NotFoundException(`No deleted user found with ID ${id}`);
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        deleted_at: null,
        is_active: true,
      },
    });
  }

  async requestPasswordReset(requestPasswordResetDto: RequestPasswordResetDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: requestPasswordResetDto.email,
        deleted_at: null,
      },
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return {
        message:
          'If your email is registered, you will receive a password reset link',
      };
    }

    const resetToken = randomBytes(32).toString('hex');
    const tokenExpiry = new Date();
    tokenExpiry.setHours(tokenExpiry.getHours() + 1); // Token valid for 1 hour

    await this.prisma.passwordReset.create({
      data: {
        token: resetToken,
        userId: user.id,
        expires_at: tokenExpiry,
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
      token: resetToken, // TODO:Remove this in production after implementing email
    };
  }

  async confirmPasswordReset(confirmPasswordResetDto: ConfirmPasswordResetDto) {
    const resetRequest = await this.prisma.passwordReset.findFirst({
      where: {
        token: confirmPasswordResetDto.token,
        expires_at: {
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

    const hashedPassword = await bcrypt.hash(
      confirmPasswordResetDto.new_password,
      10,
    );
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
