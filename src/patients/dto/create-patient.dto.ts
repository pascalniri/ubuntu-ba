import {
  IsString,
  IsOptional,
  IsEnum,
  IsDate,
  IsNumber,
  IsEmail,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  Gender,
  IdType,
  MaritalStatus,
  SettlementArea,
  ElectricityAccess,
  HIVStatus,
  PlaceOfDeath,
} from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreatePatientDto {
  @ApiPropertyOptional({
    description: 'Pain severity reference id',
    example: '2f2d4f56-2f2d-4f56-a111-111111111111',
  })
  @IsString()
  @IsOptional()
  painSeverityId?: string;

  @ApiPropertyOptional({
    description: 'Pain severity name',
    example: 'Severe',
  })
  @IsString()
  @IsOptional()
  painSeverity?: string;

  @ApiPropertyOptional({
    description: 'Death information payload',
    example: {
      dateOfDeath: '2026-03-01',
      placeOfDeath: PlaceOfDeath.Home,
      otherLocation: '',
      causeOfDeath: 'Cancer',
    },
  })
  @IsOptional()
  deathInfo?: {
    dateOfDeath: string | Date;
    placeOfDeath: PlaceOfDeath | string;
    otherLocation?: string;
    causeOfDeath?: string;
  };

  @ApiProperty({
    description: 'Type of the patient ID',
    enum: IdType,
    example: IdType.NationalId,
  })
  @IsEnum(IdType)
  @IsOptional()
  idType?: IdType;

  @ApiProperty({
    description: 'National ID number',
    example: '1234567890',
  })
  @ValidateIf(
    (o) => o.idType === IdType.NationalId || o.idType === IdType.ForeignId,
  )
  @IsString()
  idNumber?: string;

  @ApiProperty({
    description: 'Passport number',
    example: '1234567890',
  })
  @ValidateIf((o) => o.idType === IdType.Passport)
  @IsString()
  passportNumber?: string;

  @ApiProperty({
    description: 'Application number',
    example: '1234567890',
  })
  @ValidateIf((o) => o.idType === IdType.ApplicationNumber)
  @IsString()
  applicationNumber?: string;

  @ApiProperty({
    description: 'Refugee ID number',
    example: '1234567890',
  })
  @ValidateIf((o) => o.idType === IdType.RefugeeId)
  @IsString()
  refugeeNumber?: string;

  @ApiProperty({
    description: 'Refugee camp',
    example: 'Mahama',
  })
  @ValidateIf((o) => o.idType === IdType.RefugeeId)
  @IsString()
  refugeeCamp?: string;

  @ApiProperty({
    description: 'Ubuntu Health ID',
    example: '1234567890',
  })
  @IsString()
  ubuntuHealthId: string;

  @ApiProperty({
    description: 'First name',
    example: 'John',
  })
  @IsString()
  firstname: string;

  @ApiProperty({
    description: 'Last name',
    example: 'Doe',
  })
  @IsString()
  lastname: string;

  @ApiProperty({
    description: 'Date of birth',
    example: '2000-01-01',
  })
  @Type(() => Date)
  @IsDate()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return new Date(value + 'T00:00:00.000Z');
    }
    return value;
  })
  dateOfBirth: Date;

  @ApiProperty({
    description: 'Gender',
    enum: Gender,
    example: Gender.Male,
  })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({
    description: 'Marital status',
    enum: MaritalStatus,
    example: MaritalStatus.Single,
  })
  @IsEnum(MaritalStatus)
  @IsOptional()
  maritalStatus?: MaritalStatus;

  @ApiPropertyOptional({
    description: 'Primary phone number',
    example: '+250788123456',
    required: false,
  })
  @IsString()
  @IsOptional()
  primaryPhoneNumber?: string;

  @ApiPropertyOptional({
    description: 'Secondary phone number',
    example: '+250788123456',
    required: false,
  })
  @IsString()
  @IsOptional()
  secondaryPhoneNumber?: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'admin@ubuntuhealth.org',
    required: false,
  })
  @IsEmail()
  @IsOptional()
  emailAddress?: string;

  @ApiProperty({
    description: 'Nationality',
    example: 'Rwanda',
  })
  @IsString()
  @IsOptional()
  nationality?: string;

  @ApiProperty({
    description: 'Province',
    example: 'Kigali',
  })
  @ValidateIf((o) => o.nationality === 'Rwanda')
  @IsString()
  province?: string;

  @ApiProperty({
    description: 'District',
    example: 'Gasabo',
  })
  @ValidateIf((o) => o.nationality === 'Rwanda')
  @IsString()
  district?: string;

  @ApiProperty({
    description: 'Sector',
    example: 'Kinyinya',
  })
  @ValidateIf((o) => o.nationality === 'Rwanda')
  @IsString()
  sector?: string;

  @ApiProperty({
    description: 'Cell',
    example: 'Gacuriro',
  })
  @ValidateIf((o) => o.nationality === 'Rwanda')
  @IsString()
  cell?: string;

  @ApiProperty({
    description: 'Village',
    example: 'Kagugu',
  })
  @ValidateIf((o) => o.nationality === 'Rwanda')
  @IsString()
  village?: string;

  @ApiProperty({
    description: 'Living address',
    example: 'Kigali',
  })
  @IsString()
  @IsOptional()
  livingAddress?: string;

  @ApiProperty({
    description: 'Settlement area',
    enum: SettlementArea,
    example: SettlementArea.Urban,
  })
  @IsEnum(SettlementArea)
  @IsOptional()
  settlementArea?: SettlementArea;

  @ApiProperty({
    description: 'Access to electricity',
    enum: ElectricityAccess,
    example: ElectricityAccess.Yes,
  })
  @IsEnum(ElectricityAccess)
  @IsOptional()
  accessToElectricity?: ElectricityAccess;

  @ApiProperty({
    description: 'Latitude',
    example: 1.23456789,
  })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiProperty({
    description: 'Longitude',
    example: 1.23456789,
  })
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @ApiProperty({
    description: 'Mode of transport',
    example: 'Bicycle',
  })
  @IsString()
  @IsOptional()
  modeOfTransport?: string;

  @ApiProperty({
    description: 'Occupation',
    example: 'Student',
  })
  @IsString()
  @IsOptional()
  occupation?: string;

  @ApiProperty({
    description: 'Occupation other',
    example: 'Student',
  })
  @IsString()
  @IsOptional()
  occupationOther?: string;

  @ApiProperty({
    description: 'Income',
    example: 'below_30000',
  })
  @IsString()
  @IsOptional()
  income?: string;

  @ApiProperty({
    description: 'Family size',
    example: 5,
  })
  @IsNumber()
  @IsOptional()
  familySize?: number;

  @ApiProperty({
    description: 'Next of kin names',
    example: 'John Doe',
  })
  @IsString()
  @IsOptional()
  nextOfKinNames?: string;

  @ApiProperty({
    description: 'Next of kin relation',
    example: 'Brother',
  })
  @IsString()
  @IsOptional()
  nextOfKinRelation?: string;

  @ApiProperty({
    description: 'Next of kin phone number',
    example: '+250788123456',
  })
  @IsString()
  @IsOptional()
  nextOfKinPhoneNumber?: string;
}
