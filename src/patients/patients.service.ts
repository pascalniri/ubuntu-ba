import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { FindAllPatientsDto } from './dto/find-all-patients.dto';

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  async create(createPatientDto: CreatePatientDto, user: any) {
    const { sub: userId } = user;
    return this.prisma.patient.create({
      data: {
        ...createPatientDto,
        createdByUser: {
          connect: {
            id: userId
          }
        }
      },
    });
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
      deletedAt: null,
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
      orderBy: { createdAt: 'desc' },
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
        deletedAt: null,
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
      data: { deletedAt: new Date() },
    });
  }

  async restore(id: string) {
    const patient = await this.prisma.patient.findFirst({
      where: { id, deletedAt: { not: null } },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found or not deleted');
    }

    return this.prisma.patient.update({
      where: { id },
      data: { deletedAt: null },
    });
  }
} 