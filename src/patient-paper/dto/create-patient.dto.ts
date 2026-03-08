// src/patient-paper/dto/create-patient.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import {
  IdType,
  Gender,
  MaritalStatus,
  SettlementArea,
  ElectricityAccess,
  HIVStatus,
  PlaceOfDeath,
} from '@prisma/client';
import {
  IsOptional,
  IsString,
  IsEnum,
  IsDateString,
  IsNumber,
  IsInt,
  Min,
  Max,
  IsNotEmpty,
  IsEmail,
} from 'class-validator';

export class CreatePaperPatientDto {
  @ApiProperty({
    required: false,
    description: 'Enrollment-level diagnosis data',
    example: { painSeverity: 'Severe' },
  })
  @IsOptional()
  enrollmentInfo?: {
    painSeverityId?: string | null;
    painSeverity?: string | null;
  };

  @ApiProperty({ required: false })
  @IsOptional()
  deathInfo?: {
    dateOfDeath?: string | Date | null;
    placeOfDeath?: PlaceOfDeath | string | null;
    otherLocation?: string | null;
    causeOfDeath?: string | null;
  } | null;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  firstname: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  lastname: string;

  @ApiProperty({ enum: IdType, required: false })
  @IsEnum(IdType)
  @IsOptional()
  idType?: IdType;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  idNumber?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  passportNumber?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  applicationNumber?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  refugeeNumber?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  refugeeCamp?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  ubuntuHealthId?: string;

  @ApiProperty({
    required: false,
    type: String,
    description: "ISO date string e.g. '1991-01-01'",
  })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  yearOfBirth?: number;

  @ApiProperty({ required: false })
  @IsInt()
  @Min(0)
  @Max(120)
  @IsOptional()
  age?: number;

  @ApiProperty({ enum: Gender })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ enum: MaritalStatus, required: false })
  @IsEnum(MaritalStatus)
  @IsOptional()
  maritalStatus?: MaritalStatus;

  @ApiProperty({ required: false, description: 'Primary phone number' })
  @IsString()
  @IsOptional()
  primaryPhoneNumber?: string;

  @ApiProperty({ required: false, description: 'Secondary phone number' })
  @IsString()
  @IsOptional()
  secondaryPhoneNumber?: string;

  @ApiProperty({ required: false, description: 'Email address' })
  @IsEmail()
  @IsOptional()
  emailAddress?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  nationality?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  province?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  district?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  sector?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  cell?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  village?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  livingAddress?: string;

  @ApiProperty({ enum: SettlementArea, required: false })
  @IsEnum(SettlementArea)
  @IsOptional()
  settlementArea?: SettlementArea;

  @ApiProperty({ enum: ElectricityAccess, required: false })
  @IsEnum(ElectricityAccess)
  @IsOptional()
  accessToElectricity?: ElectricityAccess;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  modeOfTransport?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  occupation?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  occupationOther?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  income?: string;

  @ApiProperty({ required: false })
  @IsInt()
  @IsOptional()
  familySize?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  nextOfKinNames?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  nextOfKinRelation?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  nextOfKinPhoneNumber?: string;

  @ApiProperty({ enum: HIVStatus, required: false })
  @IsEnum(HIVStatus)
  @IsOptional()
  hivStatus?: HIVStatus;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  createdBy?: string;

  // ✅ NEW FIELDS
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  dobType?: string;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  admissionDate?: string;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  enrollmentDate?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  cancerDiagnosisId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  referredFromFacilityId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  outcome?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  status?: string;
  // Additional optional fields for patient creation
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  emrPatientId?: string | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  hospitalisedId?: string | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  freeTextDiagnosis?: string | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  painScore?: string | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  painMedicine?: string | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  otherPainMedicine?: string | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  placeOfDeath?: string | null;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  dateOfDeath?: string | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  selectedFacilityType?: string | null;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  facilityId?: string | null;
}
