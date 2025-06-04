import {
  IsEmail,
  IsString,
  IsEnum,
  IsOptional,
  MinLength,
} from 'class-validator';
import { UserRole, Gender } from '../../../generated/prisma';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  @IsOptional()
  password?: string;

  @IsString()
  first_name: string;

  @IsString()
  last_name: string;

  @IsString()
  phone_number: string;

  @IsEnum(Gender)
  gender: Gender;

  @IsString()
  facility_name: string;

  @IsString()
  facility_id: string;

  @IsString()
  facility_type: string;

  @IsEnum(UserRole)
  role: UserRole;
}
