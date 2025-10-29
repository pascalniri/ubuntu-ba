import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from './email.service';
import * as crypto from 'crypto';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';

@Injectable()
export class TwoFactorService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  // Generate 6-digit code for email verification
  private generateEmailCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Generate secure backup codes
  private generateBackupCodes(count: number = 8): string[] {
    return Array.from({ length: count }, () =>
      crypto.randomBytes(4).toString('hex').toUpperCase(),
    );
  }

  // Send 2FA code via email
  async sendEmailVerificationCode(
    userId: string,
    type: 'EMAIL_VERIFICATION' | 'APP_VERIFICATION' = 'EMAIL_VERIFICATION',
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Generate 6-digit code
    const code = this.generateEmailCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate previous unused tokens
    await this.prisma.twoFactorToken.updateMany({
      where: {
        user_id: userId,
        type: type,
        used_at: null,
      },
      data: {
        used_at: new Date(),
      },
    });

    // Create new token
    await this.prisma.twoFactorToken.create({
      data: {
        user_id: userId,
        token: code,
        type: type,
        expires_at: expiresAt,
      },
    });

    // Send email
    await this.emailService.send2FACode(user.email, code, user.first_name);

    return { success: true, expiresIn: 10 * 60 }; // 10 minutes in seconds
  }

  async verifyEmailCode(
    userId: string,
    code: string,
    type: 'EMAIL_VERIFICATION' | 'APP_VERIFICATION' = 'EMAIL_VERIFICATION',
  ): Promise<boolean> {
    const token = await this.prisma.twoFactorToken.findFirst({
      where: {
        user_id: userId,
        token: code,
        type: type,
        used_at: null,
        expires_at: {
          gte: new Date(),
        },
      },
    });

    if (!token) {
      // Let's also check what tokens exist for this user
      const allUserTokens = await this.prisma.twoFactorToken.findMany({
        where: { user_id: userId },
        select: {
          token: true,
          type: true,
          used_at: true,
          expires_at: true,
          created_at: true,
        },
      });
      return false;
    }

    // Mark token as used
    await this.prisma.twoFactorToken.update({
      where: { id: token.id },
      data: { used_at: new Date() },
    });

    return true;
  }

  // Enable 2FA for user (email-based)
  async enableTwoFactor(userId: string) {
    const backupCodes = this.generateBackupCodes();

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        two_factor_enabled: true,
        backup_codes: backupCodes,
      },
    });

    return {
      success: true,
      backupCodes,
      message:
        'Two-factor authentication has been enabled. Please save these backup codes in a secure location.',
    };
  }

  // Disable 2FA for user
  async disableTwoFactor(
    userId: string,
  ): Promise<{ success: boolean; message?: string }> {
    try {
      const updateResult = await this.prisma.user.update({
        where: { id: userId },
        data: {
          two_factor_enabled: false,
          two_factor_secret: null,
          backup_codes: [],
        },
      });

      await this.prisma.twoFactorToken.deleteMany({
        where: {
          user_id: userId,
          used_at: null,
        },
      });

      return {
        success: true,
        message: 'Two-factor authentication disabled successfully',
      };
    } catch (error) {
      console.error('Error disabling 2FA:', error); // Debug log
      throw new InternalServerErrorException(
        'Failed to disable two-factor authentication',
      );
    }
  }

  // Verify backup code
  async verifyBackupCode(userId: string, code: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { backup_codes: true },
    });

    if (!user || !user.backup_codes.includes(code.toUpperCase())) {
      return false;
    }

    // Remove used backup code
    const updatedCodes = user.backup_codes.filter(
      (c) => c !== code.toUpperCase(),
    );

    await this.prisma.user.update({
      where: { id: userId },
      data: { backup_codes: updatedCodes },
    });

    return true;
  }

  // Generate TOTP secret and QR code for authenticator apps
  async generateTOTPSecret(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const secret = speakeasy.generateSecret({
      name: `${user.first_name} ${user.last_name}`,
      issuer: 'Ubuntu Health', // Updated with your app name
      length: 32,
    });

    // Don't save the secret yet - only save after verification

    if (!secret.otpauth_url) {
      throw new Error('OTPAuth URL was not generated');
    }

    const qrCode = await QRCode.toDataURL(secret.otpauth_url);

    return {
      secret: secret.base32,
      qrCode,
      manualEntryKey: secret.base32,
    };
  }

  // Verify TOTP token and enable TOTP
  async verifyAndEnableTOTP(userId: string, secret: string, token: string) {
    const verified = speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: 2, // Allow 2 time steps of tolerance
    });

    if (!verified) {
      throw new BadRequestException('Invalid authentication code');
    }

    const backupCodes = this.generateBackupCodes();

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        two_factor_enabled: true,
        two_factor_secret: secret,
        backup_codes: backupCodes,
      },
    });

    return {
      success: true,
      backupCodes,
      message: 'Authenticator app has been successfully configured.',
    };
  }

  // Verify TOTP token
  async verifyTOTP(userId: string, token: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { two_factor_secret: true },
    });

    if (!user || !user.two_factor_secret) {
      return false;
    }

    return speakeasy.totp.verify({
      secret: user.two_factor_secret,
      encoding: 'base32',
      token: token,
      window: 2,
    });
  }

  // Check if user has 2FA enabled
  async getUserTwoFactorStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        two_factor_enabled: true,
        two_factor_secret: true,
        backup_codes: true,
      },
    });

    return {
      enabled: user?.two_factor_enabled || false,
      hasAuthenticatorApp: !!user?.two_factor_secret,
      backupCodesCount: user?.backup_codes?.length || 0,
    };
  }

  async verifyAny2FACode(userId: string, code: string): Promise<boolean> {
    const user = await this.getUserTwoFactorStatus(userId);
    // Try TOTP if available
    if (user.hasAuthenticatorApp) {
      const totpResult = await this.verifyTOTP(userId, code);
      if (totpResult) return true;
    } else {
      console.log('📱 Skipping TOTP (no authenticator app)');
    }

    // Try email verification
    const emailResult = await this.verifyEmailCode(
      userId,
      code,
      'EMAIL_VERIFICATION',
    );
    if (emailResult) return true;

    // Try backup code
    const backupResult = await this.verifyBackupCode(userId, code);

    return backupResult;
  }

  // Specific method for login verification that handles APP_VERIFICATION tokens
  async verifyLoginCode(userId: string, code: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        two_factor_secret: true,
        two_factor_enabled: true,
      },
    });

    if (!user || !user.two_factor_enabled) {
      return false;
    }

    // Try TOTP first (if user has authenticator app)
    if (user.two_factor_secret) {
      const isValidTOTP = await this.verifyTOTP(userId, code);
      if (isValidTOTP) return true;
    }

    // Try email code with APP_VERIFICATION type (for login)
    const isValidAppEmail = await this.verifyEmailCode(
      userId,
      code,
      'APP_VERIFICATION',
    );
    if (isValidAppEmail) return true;

    // Try email code with EMAIL_VERIFICATION type (for general 2FA)
    const isValidEmail = await this.verifyEmailCode(
      userId,
      code,
      'EMAIL_VERIFICATION',
    );
    if (isValidEmail) return true;

    // Try backup code
    const isValidBackup = await this.verifyBackupCode(userId, code);
    if (isValidBackup) return true;

    return false;
  }

  // Send login-specific 2FA code
  async sendLoginVerificationCode(userId: string) {
    return this.sendEmailVerificationCode(userId, 'APP_VERIFICATION');
  }
}