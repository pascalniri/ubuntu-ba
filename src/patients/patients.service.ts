import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { FindAllPatientsDto } from './dto/find-all-patients.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  async create(createPatientDto: CreatePatientDto, user: any) {
    const { sub: userId } = user;
    const data = {
      ...createPatientDto,
      dateOfBirth: new Date(createPatientDto.dateOfBirth),
      createdByUser: {
        connect: {
          id: userId
        }
      }
    };

    try {
      return await this.prisma.patient.create({
        data
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          const field = error.meta?.target?.[0];
          let message = 'A record with this value already exists.';
          
          if (field === 'ubuntuHealthId') {
            message = 'A patient with this Ubuntu Health ID already exists.';
          } else if (field === 'idNumber') {
            message = 'A patient with this ID number already exists.';
          } else if (field === 'passportNumber') {
            message = 'A patient with this passport number already exists.';
          } else if (field === 'refugeeNumber') {
            message = 'A patient with this refugee number already exists.';
          }
          
          throw new ConflictException(message);
        }
      }
      throw error;
    }
  }

  async findAll(query: FindAllPatientsDto) {
    const {
      page = 1,
      limit = 10,
      search,
      firstname,
      lastname,
      ubuntuHealthId,
      idType,
      idNumber,
      passportNumber,
      refugeeNumber,
      gender,
      nationality,
    } = query;

    const skip = (page - 1) * limit;

    // Build the where clause
    const where: any = {
      deleted_at: null,
    };

    // Add search condition if provided
    if (search) {
      where.OR = [
        { firstname: { contains: search, mode: 'insensitive' } },
        { lastname: { contains: search, mode: 'insensitive' } },
        { ubuntuHealthId: { contains: search, mode: 'insensitive' } },
        { idNumber: { contains: search, mode: 'insensitive' } },
        { passportNumber: { contains: search, mode: 'insensitive' } },
        { refugeeNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Add specific field filters
    if (firstname) where.firstname = { contains: firstname, mode: 'insensitive' };
    if (lastname) where.lastname = { contains: lastname, mode: 'insensitive' };
    if (ubuntuHealthId) where.ubuntuHealthId = { contains: ubuntuHealthId, mode: 'insensitive' };
    if (idType) where.idType = idType;
    if (idNumber) where.idNumber = { contains: idNumber, mode: 'insensitive' };
    if (passportNumber) where.passportNumber = { contains: passportNumber, mode: 'insensitive' };
    if (refugeeNumber) where.refugeeNumber = { contains: refugeeNumber, mode: 'insensitive' };
    if (gender) where.gender = gender;
    if (nationality) where.nationality = { contains: nationality, mode: 'insensitive' };

    // Get total count for pagination
    const total = await this.prisma.patient.count({ where });

    // Get paginated results
    const patients = await this.prisma.patient.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { created_at: 'desc' },
    });

    return {
      data: patients,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const patient = await this.prisma.patient.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!patient) {
      throw new NotFoundException(`Patient not found`);
    }

    return patient;
  }

  async update(id: string, updatePatientDto: UpdatePatientDto) {
    const patient = await this.findOne(id);

    // Handle undefined values by setting them to null in the database
    const data = Object.entries(updatePatientDto).reduce((acc, [key, value]) => {
      if (value === undefined) {
        acc[key] = { set: null };
      } else {
        acc[key] = value;
      }
      return acc;
    }, {} as any);

    return this.prisma.patient.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    const patient = await this.findOne(id);
    return this.prisma.patient.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }

  async restore(id: string) {
    const patient = await this.prisma.patient.findFirst({
      where: { id, deleted_at: { not: null } },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found or not deleted');
    }

    return this.prisma.patient.update({
      where: { id },
      data: { deleted_at: null },
    });
  }
} 