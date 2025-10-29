import {
  Controller,
  Post,
  Get,
  Body,
  Request,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TwoFactorService } from './two-factor.service';

// DTOs for Swagger documentation
class VerifyCodeDto {
  /**
   * The 6-digit verification code
   * @example "123456"
   */
  code: string;
}

class TOTPVerifyDto {
  /**
   * The TOTP secret key
   * @example "JBSWY3DPEHPK3PXP"
   */
  secret: string;

  /**
   * The 6-digit TOTP token from authenticator app
   * @example "123456"
   */
  token: string;
}

class TwoFactorStatusResponse {
  /**
   * Whether 2FA is enabled for the user
   * @example true
   */
  enabled: boolean;

  /**
   * Whether user has configured an authenticator app
   * @example false
   */
  hasAuthenticatorApp: boolean;

  /**
   * Number of backup codes available
   * @example 8
   */
  backupCodesCount: number;
}

class SuccessResponse {
  /**
   * Indicates successful operation
   * @example true
   */
  success: boolean;
}

class SendCodeResponse {
  /**
   * Indicates successful code sending
   * @example true
   */
  success: boolean;

  /**
   * Code expiration time in seconds
   * @example 600
   */
  expiresIn: number;
}

class EnableTwoFactorResponse {
  /**
   * Indicates successful 2FA enablement
   * @example true
   */
  success: boolean;

  /**
   * Array of backup codes for account recovery
   * @example ["A1B2C3D4", "E5F6G7H8"]
   */
  backupCodes: string[];

  /**
   * Success message
   * @example "Two-factor authentication has been enabled. Please save these backup codes in a secure location."
   */
  message: string;
}

class TOTPSetupResponse {
  /**
   * The TOTP secret key
   * @example "JBSWY3DPEHPK3PXP"
   */
  secret: string;

  /**
   * Base64-encoded QR code image
   * @example "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
   */
  qrCode: string;

  /**
   * Manual entry key for authenticator apps
   * @example "JBSWY3DPEHPK3PXP"
   */
  manualEntryKey: string;
}

@ApiTags('Two-Factor Authentication')
@ApiBearerAuth()
@Controller('v1/two-factor')
@UseGuards(JwtAuthGuard)
@ApiUnauthorizedResponse({
  description: 'Unauthorized - Valid JWT token required',
  schema: {
    example: {
      statusCode: 401,
      message: 'Unauthorized',
    },
  },
})
export class TwoFactorController {
  constructor(private twoFactorService: TwoFactorService) {}

  @Get('status')
  @ApiOperation({
    summary: 'Get Two-Factor Authentication Status',
    description:
      'Retrieve the current 2FA configuration status for the authenticated user',
  })
  @ApiOkResponse({
    description: 'Successfully retrieved 2FA status',
    type: TwoFactorStatusResponse,
  })
  async getStatus(@Request() req): Promise<TwoFactorStatusResponse> {
    return this.twoFactorService.getUserTwoFactorStatus(req.user.sub);
  }

  @Post('send-code')
  @ApiOperation({
    summary: 'Send Email Verification Code',
    description:
      "Send a 6-digit verification code to the user's email address for 2FA setup or verification",
  })
  @ApiOkResponse({
    description: 'Verification code sent successfully',
    type: SendCodeResponse,
  })
  @ApiBadRequestResponse({
    description: 'Failed to send verification code',
    schema: {
      example: {
        statusCode: 400,
        message: 'User not found',
      },
    },
  })
  async sendCode(@Request() req): Promise<SendCodeResponse> {
    return this.twoFactorService.sendEmailVerificationCode(
      req.user.sub,
      'EMAIL_VERIFICATION',
    );
  }

  @Post('verify-email')
  @ApiOperation({
    summary: 'Verify Email Code',
    description: "Verify the 6-digit code sent to the user's email address",
  })
  @ApiBody({
    type: VerifyCodeDto,
    description: 'The 6-digit verification code received via email',
  })
  @ApiOkResponse({
    description: 'Email code verified successfully',
    type: SuccessResponse,
  })
  @ApiBadRequestResponse({
    description: 'Invalid or expired verification code',
    schema: {
      example: {
        statusCode: 400,
        message: 'Invalid or expired code',
      },
    },
  })
  async verifyEmail(
    @Request() req,
    @Body() body: VerifyCodeDto,
  ): Promise<SuccessResponse> {
    const isValid = await this.twoFactorService.verifyEmailCode(
      req.user.sub,
      body.code,
      'EMAIL_VERIFICATION',
    );

    if (!isValid) {
      throw new BadRequestException('Invalid or expired code');
    }

    return { success: true };
  }

  @Post('enable')
  @ApiOperation({
    summary: 'Enable Two-Factor Authentication',
    description:
      'Enable 2FA for the user account and generate backup codes. Email verification must be completed first.',
  })
  @ApiOkResponse({
    description: '2FA enabled successfully with backup codes',
    type: EnableTwoFactorResponse,
  })
  @ApiBadRequestResponse({
    description: '2FA enablement failed',
    schema: {
      example: {
        statusCode: 400,
        message: 'Email verification required before enabling 2FA',
      },
    },
  })
  async enable(@Request() req): Promise<EnableTwoFactorResponse> {
    return this.twoFactorService.enableTwoFactor(req.user.sub);
  }

  @Post('disable')
  @ApiOperation({
    summary: 'Disable Two-Factor Authentication',
    description:
      'Disable 2FA for the user account. Requires verification with current 2FA method (email code, TOTP, or backup code).',
  })
  @ApiBody({
    type: VerifyCodeDto,
    description:
      'Verification code from current 2FA method (email, TOTP, or backup code)',
  })
  @ApiOkResponse({
    description: '2FA disabled successfully',
    type: SuccessResponse,
  })
  @ApiBadRequestResponse({
    description: '2FA is not enabled or invalid verification code',
    schema: {
      examples: {
        notEnabled: {
          value: {
            statusCode: 400,
            message: 'Two-factor authentication is not enabled',
          },
        },
        invalidCode: {
          value: {
            statusCode: 400,
            message: 'Invalid verification code',
          },
        },
      },
    },
  })

async disable(
    @Request() req,
    @Body() body: VerifyCodeDto,
  ): Promise<SuccessResponse> {
    // Verify current 2FA before disabling
    const user = await this.twoFactorService.getUserTwoFactorStatus(
      req.user.sub,
    );

    if (!user.enabled) {
      throw new BadRequestException('Two-factor authentication is not enabled');
    }
    // Use the helper method to verify any type of 2FA code
    const isValid = await this.twoFactorService.verifyAny2FACode(
      req.user.sub,
      body.code,
    );

    if (!isValid) {
      throw new BadRequestException('Invalid verification code');
    }

    return this.twoFactorService.disableTwoFactor(req.user.sub);
  }

  @Get('totp/generate')
  @ApiOperation({
    summary: 'Generate TOTP Secret',
    description:
      'Generate a new TOTP secret and QR code for setting up authenticator apps like Google Authenticator',
  })
  @ApiOkResponse({
    description: 'TOTP secret and QR code generated successfully',
    type: TOTPSetupResponse,
  })
  @ApiBadRequestResponse({
    description: 'Failed to generate TOTP secret',
    schema: {
      example: {
        statusCode: 400,
        message: 'User not found',
      },
    },
  })
  async generateTOTP(@Request() req): Promise<TOTPSetupResponse> {
    return this.twoFactorService.generateTOTPSecret(req.user.sub);
  }

  @Post('totp/verify')
  @ApiOperation({
    summary: 'Verify and Enable TOTP',
    description:
      'Verify the TOTP code from authenticator app and enable TOTP-based 2FA',
  })
  @ApiBody({
    type: TOTPVerifyDto,
    description: 'TOTP secret and verification token from authenticator app',
  })
  @ApiOkResponse({
    description: 'TOTP verified and enabled successfully',
    type: EnableTwoFactorResponse,
  })
  @ApiBadRequestResponse({
    description: 'Invalid authenticator code',
    schema: {
      example: {
        statusCode: 400,
        message: 'Invalid authentication code',
      },
    },
  })
  async verifyTOTP(
    @Request() req,
    @Body() body: TOTPVerifyDto,
  ): Promise<EnableTwoFactorResponse> {
    return this.twoFactorService.verifyAndEnableTOTP(
      req.user.sub,
      body.secret,
      body.token,
    );
  }

  @Post('backup-code/verify')
  @ApiOperation({
    summary: 'Verify Backup Code',
    description:
      'Verify a backup code. Each backup code can only be used once and will be removed after successful verification.',
  })
  @ApiBody({
    type: VerifyCodeDto,
    description: 'One of the backup codes provided during 2FA setup',
  })
  @ApiOkResponse({
    description: 'Backup code verified successfully',
    type: SuccessResponse,
  })
  @ApiBadRequestResponse({
    description: 'Invalid backup code',
    schema: {
      example: {
        statusCode: 400,
        message: 'Invalid backup code',
      },
    },
  })
  async verifyBackupCode(
    @Request() req,
    @Body() body: VerifyCodeDto,
  ): Promise<SuccessResponse> {
    const isValid = await this.twoFactorService.verifyBackupCode(
      req.user.sub,
      body.code,
    );

    if (!isValid) {
      throw new BadRequestException('Invalid backup code');
    }

    return { success: true };
  }
}