import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  Request,
  Param,
  Delete,
  Patch,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  RequestPasswordResetDto,
  ConfirmPasswordResetDto,
} from './dto/password-reset.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { isAdmin } from './helpers/role.helper';
import { TwoFactorService } from '../two-factor-auth/two-factor.service';

@ApiTags('Authentication & User Management')
@ApiBearerAuth()
@Controller('v1/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly twoFactorService: TwoFactorService,
  ) {}

  @Post('token')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('secondLogin')
  async secondLogin(@Body('email') email: string) {
    return this.authService.secondLogin(email);
  }

  @Post('users')
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.authService.createUser(createUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('users')
  async getUsers(
    @Request() req,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    if (!isAdmin(req.user)) {
      return this.authService.getCurrentUser(req.user);
    }
    return this.authService.getUsers(page, limit, req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('users/me')
  async getCurrentUser(@Request() req) {
    return this.authService.getCurrentUser(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('users/:id')
  @ApiOperation({ summary: 'Get a single user by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'User retrieved successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserById(@Request() req, @Param('id') id: string) {
    if (!isAdmin(req.user)) {
      throw new ForbiddenException('Admin access required');
    }
    return this.authService.getUserById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('users/:id')
  @ApiOperation({ summary: 'Update a single user by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateUser(
    @Request() req,
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    if (!isAdmin(req.user)) {
      throw new ForbiddenException('Admin access required');
    }
    return this.authService.updateUser(id, updateUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('users/:id')
  @ApiOperation({ summary: 'Soft delete a user (Admin only)' })
  @ApiResponse({ status: 200, description: 'User soft deleted successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async softDeleteUser(@Request() req, @Param('id') id: string) {
    if (!isAdmin(req.user)) {
      throw new ForbiddenException('Admin access required');
    }
    return this.authService.softDeleteUser(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('users/:id/restore')
  @ApiOperation({ summary: 'Restore a soft-deleted user (Admin only)' })
  @ApiResponse({ status: 200, description: 'User restored successfully' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async restoreUser(@Request() req, @Param('id') id: string) {
    if (!isAdmin(req.user)) {
      throw new ForbiddenException('Admin access required');
    }
    return this.authService.restoreUser(id);
  }

  @Post('password-reset')
  async requestPasswordReset(
    @Body() requestPasswordResetDto: RequestPasswordResetDto,
  ) {
    return this.authService.requestPasswordReset(requestPasswordResetDto);
  }

  @Post('password-reset/confirm')
  async confirmPasswordReset(
    @Body() confirmPasswordResetDto: ConfirmPasswordResetDto,
  ) {
    return this.authService.confirmPasswordReset(confirmPasswordResetDto);
  }

  // Send login verification code - this should use APP_VERIFICATION type
  @Post('2fa/resend-code')
  async resend2FACode(@Body('userId') userId: string) {
    return this.twoFactorService.sendLoginVerificationCode(userId);
  }
}
