import {
  IsEmail,
  IsString,
  IsEnum,
  IsOptional,
  MinLength,
} from 'class-validator';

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
  facility_id: string;

  @IsEnum(UserRole)
  role: UserRole;
}
