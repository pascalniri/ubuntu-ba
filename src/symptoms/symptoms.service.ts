import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSymptomDto } from './dto/create-symptom.dto';
import { UpdateSymptomDto } from './dto/update-symptom.dto';

@Injectable()
export class SymptomsService {
  constructor(private prisma: PrismaService) {}

  async create(createSymptomDto: CreateSymptomDto) {
    if (!createSymptomDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingSymptom = await this.prisma.symptom.findFirst({
      where: {
        name: createSymptomDto.name,
      },
    });

    if (existingSymptom) {
      throw new BadRequestException('Symptom already exists');
    }

    return this.prisma.symptom.create({
      data: createSymptomDto,
    });
  }

  async findAll() {
    return this.prisma.symptom.findMany({
      where: {
        deleted_at: null,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const symptom = await this.prisma.symptom.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!symptom) {
      throw new NotFoundException('Symptom not found');
    }

    return symptom;
  }

  async update(id: string, updateSymptomDto: UpdateSymptomDto) {
    if (!updateSymptomDto.name) {
      throw new BadRequestException('Name is required');
    }

    await this.findOne(id);

    return this.prisma.symptom.update({
      where: { id },
      data: updateSymptomDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.symptom.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }
}
