import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTerminalSymptomDto } from './dto/create-terminal-symptom.dto';
import { UpdateTerminalSymptomDto } from './dto/update-terminal-symptom.dto';

@Injectable()
export class TerminalSymptomsService {
  constructor(private prisma: PrismaService) {}

  async create(createTerminalSymptomDto: CreateTerminalSymptomDto) {
    if (!createTerminalSymptomDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingTerminalSymptom = await this.prisma.terminalSymptom.findFirst(
      {
        where: {
          name: createTerminalSymptomDto.name,
        },
      },
    );

    if (existingTerminalSymptom) {
      throw new BadRequestException('Terminal symptom already exists');
    }

    return this.prisma.terminalSymptom.create({
      data: createTerminalSymptomDto,
    });
  }

  async findAll() {
    return this.prisma.terminalSymptom.findMany({
      where: {
        deleted_at: null,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const terminalSymptom = await this.prisma.terminalSymptom.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!terminalSymptom) {
      throw new NotFoundException('Terminal symptom not found');
    }

    return terminalSymptom;
  }

  async update(id: string, updateTerminalSymptomDto: UpdateTerminalSymptomDto) {
    if (!updateTerminalSymptomDto.name) {
      throw new BadRequestException('Name is required');
    }

    await this.findOne(id);

    return this.prisma.terminalSymptom.update({
      where: { id },
      data: updateTerminalSymptomDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.terminalSymptom.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }
}
