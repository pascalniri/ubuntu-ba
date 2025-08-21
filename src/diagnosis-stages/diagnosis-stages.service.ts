import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDiagnosisStageDto } from './dto/create-diagnosis-stage.dto';
import { UpdateDiagnosisStageDto } from './dto/update-diagnosis-stage.dto';

@Injectable()
export class DiagnosisStagesService {
  constructor(private prisma: PrismaService) {}

  async create(createDiagnosisStageDto: CreateDiagnosisStageDto) {
    if (!createDiagnosisStageDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingDiagnosisStage = await this.prisma.diagnosisStage.findFirst({
      where: {
        name: createDiagnosisStageDto.name,
      },
    });

    if (existingDiagnosisStage) {
      throw new BadRequestException('Diagnosis stage already exists');
    }

    return this.prisma.diagnosisStage.create({
      data: createDiagnosisStageDto,
    });
  }

  async findAll() {
    return this.prisma.diagnosisStage.findMany({
      where: {
        deleted_at: null,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const diagnosisStage = await this.prisma.diagnosisStage.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!diagnosisStage) {
      throw new NotFoundException('Diagnosis stage not found');
    }

    return diagnosisStage;
  }

  async update(id: string, updateDiagnosisStageDto: UpdateDiagnosisStageDto) {
    if (!updateDiagnosisStageDto.name) {
      throw new BadRequestException('Name is required');
    }

    await this.findOne(id);

    return this.prisma.diagnosisStage.update({
      where: { id },
      data: updateDiagnosisStageDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.diagnosisStage.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }
}
