import { IsString, IsOptional, IsEnum, IsDate, IsNumber, IsEmail, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer';
import { Gender, IdType, MaritalStatus, SettlementArea, ElectricityAccess, HIVStatus } from '@prisma/client';

export class CreatePatientDto {
  @IsEnum(IdType)
  @IsOptional()
  idType?: IdType;

  @ValidateIf(o => o.idType === IdType.NationalId || o.idType === IdType.ForeignId)
  @IsString()
  idNumber?: string;

  @ValidateIf(o => o.idType === IdType.Passport)
  @IsString()
  passportNumber?: string;

  @ValidateIf(o => o.idType === IdType.ApplicationNumber)
  @IsString()
  applicationNumber?: string;

  @ValidateIf(o => o.idType === IdType.RefugeeId)
  @IsString()
  refugeeNumber?: string;

  @ValidateIf(o => o.idType === IdType.RefugeeId)
  @IsString()
  refugeeCamp?: string;

  @IsString()
  ubuntuHealthId: string;

  @IsString()
  firstname: string;

  @IsString()
  lastname: string;

  @Type(() => Date)
  @IsDate()
  dateOfBirth: Date;

  @IsEnum(Gender)
  gender: Gender;

  @IsEnum(MaritalStatus)
  @IsOptional()
  maritalStatus?: MaritalStatus;

  @IsString()
  @IsOptional()
  primaryPhoneNumber?: string;

  @IsString()
  @IsOptional()
  secondaryPhoneNumber?: string;

  @IsEmail()
  @IsOptional()
  emailAddress?: string;

  @IsString()
  @IsOptional()
  nationality?: string;

  @ValidateIf(o => o.nationality === 'Rwanda')
  @IsString()
  province?: string;

  @ValidateIf(o => o.nationality === 'Rwanda')
  @IsString()
  district?: string;

  @ValidateIf(o => o.nationality === 'Rwanda')
  @IsString()
  sector?: string;

  @ValidateIf(o => o.nationality === 'Rwanda')
  @IsString()
  cell?: string;

  @ValidateIf(o => o.nationality === 'Rwanda')
  @IsString()
  village?: string;

  @IsString()
  @IsOptional()
  livingAddress?: string;

  @IsEnum(SettlementArea)
  @IsOptional()
  settlementArea?: SettlementArea;

  @IsEnum(ElectricityAccess)
  @IsOptional()
  accessToElectricity?: ElectricityAccess;

  @IsNumber()
  @IsOptional()
  latitude?: number;

  @IsNumber()
  @IsOptional()
  longitude?: number;

  @IsString()
  @IsOptional()
  modeOfTransport?: string;

  @IsString()
  @IsOptional()
  occupation?: string;

  @IsString()
  @IsOptional()
  occupationOther?: string;

  @IsString()
  @IsOptional()
  income?: string;

  @IsNumber()
  @IsOptional()
  familySize?: number;

  @IsString()
  @IsOptional()
  nextOfKinNames?: string;

  @IsString()
  @IsOptional()
  nextOfKinRelation?: string;

  @IsString()
  @IsOptional()
  nextOfKinPhoneNumber?: string;

  @IsEnum(HIVStatus)
  @IsOptional()
  hivStatus?: HIVStatus;
} 