import { IsOptional, IsString, IsNumber, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { Gender, IdType } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class FindAllPatientsDto {
  @ApiProperty({
    description: 'Search by name, ID, or phone number',
    example: 'John',
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({
    description: 'Search by first name',
    example: 'John',
    required: false,
  })
  @IsOptional()
  @IsString()
  firstname?: string;

  @ApiProperty({
    description: 'Search by last name',
    example: 'Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  lastname?: string;

  @ApiProperty({
    description: 'Search by Ubuntu Health ID',
    example: '1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  ubuntuHealthId?: string;

  @ApiProperty({
    description: 'Search by ID type',
    enum: IdType,
    example: IdType.NationalId,
    required: false,
  })
  @IsOptional()
  @IsEnum(IdType)
  idType?: IdType;

  @ApiProperty({
    description: 'Search by ID number',
    example: '1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  idNumber?: string;

  @ApiProperty({
    description: 'Search by passport number',
    example: '1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  passportNumber?: string;

  @ApiProperty({
    description: 'Search by refugee number',
    example: '1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  refugeeNumber?: string;

  @ApiProperty({
    description: 'Search by gender',
    enum: Gender,
    example: Gender.Male,
    required: false,
  })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({
    description: 'Search by nationality',
    example: 'Rwanda',
    required: false,
  })
  @IsOptional()
  @IsString()
  nationality?: string;

  @ApiProperty({
    description: 'Page number',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({
    description: 'Limit number',
    example: 10,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  limit?: number = 10;
}
