import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDiagnosisDto } from './dto/create-diagnosis.dto';
import { UpdateDiagnosisDto } from './dto/update-diagnosis.dto';
import { NcdCategory } from '@prisma/client';

@Injectable()
export class DiagnosesService {
  constructor(private prisma: PrismaService) {}

  private normalizeDiagnosisPayload(
    diagnosisDto: CreateDiagnosisDto | UpdateDiagnosisDto,
  ) {
    const payload: any = { ...diagnosisDto };

    if (payload.ncdCategory === NcdCategory.CANCER) {
      payload.isCancer = true;
    } else if (payload.ncdCategory !== undefined) {
      payload.isCancer = false;
    } else if (payload.isCancer === true) {
      payload.ncdCategory = NcdCategory.CANCER;
    }

    return payload;
  }

  async create(createDiagnosisDto: CreateDiagnosisDto) {
    if (!createDiagnosisDto.code || createDiagnosisDto.code.length < 2) {
      throw new BadRequestException(
        'Diagnosis code is required and must be at least 2 characters long',
      );
    }
    if (!createDiagnosisDto.label || createDiagnosisDto.label.length < 3) {
      throw new BadRequestException(
        'Diagnosis label is required and must be at least 3 characters long',
      );
    }

    const existingDiagnosis = await this.prisma.diagnosis.findFirst({
      where: {
        code: createDiagnosisDto.code,
      },
    });

    if (existingDiagnosis) {
      throw new ConflictException('Diagnosis with this code already exists');
    }

    return this.prisma.diagnosis.create({
      data: this.normalizeDiagnosisPayload(createDiagnosisDto),
    });
  }

  findAll() {
    return this.prisma.diagnosis.findMany({
      where: {
        deleted_at: null,
      },
    });
  }

  async findOne(id: string) {
    const diagnosis = await this.prisma.diagnosis.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!diagnosis) {
      throw new NotFoundException(`Diagnosis with ID ${id} not found`);
    }

    return diagnosis;
  }

  async update(id: string, updateDiagnosisDto: UpdateDiagnosisDto) {
    await this.findOne(id);

    if (updateDiagnosisDto.code) {
      const existingDiagnosis = await this.prisma.diagnosis.findFirst({
        where: {
          code: updateDiagnosisDto.code,
          id: { not: id },
        },
      });

      if (existingDiagnosis) {
        throw new ConflictException('Diagnosis with this code already exists');
      }
    }

    return this.prisma.diagnosis.update({
      where: { id },
      data: this.normalizeDiagnosisPayload(updateDiagnosisDto),
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.diagnosis.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }
}
