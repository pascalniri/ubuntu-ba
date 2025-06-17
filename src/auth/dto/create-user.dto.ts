import {
  IsEmail,
  IsString,
  IsEnum,
  IsOptional,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
  PreferNotToSay = 'PreferNotToSay',
}

export enum UserRole {
  Admin = 'Admin',
  HospitalDataManager = 'HospitalDataManager',
  HospitalME = 'HospitalME',
  PeerTrainerDoctor = 'PeerTrainerDoctor',
  PeerTrainerNurse = 'PeerTrainerNurse',
  CHWRepresentative = 'CHWRepresentative',
  Doctor = 'Doctor',
  Nurse = 'Nurse',
}

export class CreateUserDto {
  @ApiProperty({
    description: 'Email address of the user',
    example: 'admin@ubuntuhealth.org'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password (minimum 6 characters)',
    example: 'Admin@123',
    minLength: 6,
    required: false
  })
  @IsString()
  @MinLength(6)
  @IsOptional()
  password?: string;

  @ApiProperty({
    description: 'First name of the user',
    example: 'John'
  })
  @IsString()
  first_name: string;

  @ApiProperty({
    description: 'Last name of the user',
    example: 'Doe'
  })
  @IsString()
  last_name: string;

  @ApiProperty({
    description: 'Phone number of the user',
    example: '+250788123456'
  })
  @IsString()
  phone_number: string;

  @ApiProperty({
    description: 'Gender of the user',
    enum: Gender,
    example: Gender.Male
  })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({
    description: 'ID of the facility where the user works',
    example: 'facility-123'
  })
  @IsString()
  facility_id: string;

  @ApiProperty({
    description: 'Role of the user in the system',
    enum: UserRole,
    example: UserRole.Doctor
  })
  @IsEnum(UserRole)
  role: UserRole;
}
