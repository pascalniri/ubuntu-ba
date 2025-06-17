import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInterventionDto } from './dto/create-intervention.dto';
import { UpdateInterventionDto } from './dto/update-intervention.dto';

@Injectable()
export class InterventionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createInterventionDto: CreateInterventionDto) {
    if (!createInterventionDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingIntervention = await this.prisma.intervention.findFirst({
      where: {
        name: createInterventionDto.name,
        deleted_at: null,
      },
    });

    if (existingIntervention) {
      throw new BadRequestException(
        'Intervention with this name already exists',
      );
    }

    return this.prisma.intervention.create({
      data: createInterventionDto,
    });
  }

  async findAll() {
    return this.prisma.intervention.findMany({
      where: {
        deleted_at: null,
      },
    });
  }

  async findOne(id: string) {
    const intervention = await this.prisma.intervention.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!intervention) {
      throw new NotFoundException(`Intervention with ID ${id} not found`);
    }

    return intervention;
  }

  async update(id: string, updateInterventionDto: UpdateInterventionDto) {
    await this.findOne(id);

    if (!updateInterventionDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingIntervention = await this.prisma.intervention.findFirst({
      where: {
        name: updateInterventionDto.name,
        id: { not: id },
        deleted_at: null,
      },
    });

    if (existingIntervention) {
      throw new BadRequestException(
        'Intervention with this name already exists',
      );
    }

    return this.prisma.intervention.update({
      where: { id },
      data: updateInterventionDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.intervention.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }
}
