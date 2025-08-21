import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePainSeverityDto } from './dto/create-pain-severity.dto';
import { UpdatePainSeverityDto } from './dto/update-pain-severity.dto';
import { PainSeverity } from '@prisma/client';

@Injectable()
export class PainSeverityService {
  constructor(private prisma: PrismaService) {}

  async create(
    createPainSeverityDto: CreatePainSeverityDto,
  ): Promise<PainSeverity> {
    if (!createPainSeverityDto.name || !createPainSeverityDto.code) {
      throw new BadRequestException('Name and code are required');
    }

    const existingPainSeverity = await this.prisma.painSeverity.findFirst({
      where: {
        OR: [
          { name: createPainSeverityDto.name },
          { code: createPainSeverityDto.code },
        ],
      },
    });

    if (existingPainSeverity) {
      throw new BadRequestException(
        'Pain severity level with this name or code already exists',
      );
    }

    return this.prisma.painSeverity.create({
      data: createPainSeverityDto,
    });
  }

  async findAll(): Promise<PainSeverity[]> {
    return this.prisma.painSeverity.findMany({
      where: {
        deleted_at: null,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async findOne(id: string): Promise<PainSeverity> {
    const painSeverity = await this.prisma.painSeverity.findFirst({
      where: {
        id,
        deleted_at: null,
      },
    });

    if (!painSeverity) {
      throw new NotFoundException('Pain severity level not found');
    }

    return painSeverity;
  }

  async update(
    id: string,
    updatePainSeverityDto: UpdatePainSeverityDto,
  ): Promise<PainSeverity> {
    await this.findOne(id);
    if (!updatePainSeverityDto.name && !updatePainSeverityDto.code) {
      throw new BadRequestException('Name and code are required');
    }

    const existingPainSeverity = await this.prisma.painSeverity.findFirst({
      where: {
        OR: [
          { name: updatePainSeverityDto.name },
          { code: updatePainSeverityDto.code },
        ],
        NOT: {
          id,
        },
      },
    });

    if (existingPainSeverity) {
      throw new BadRequestException(
        'Pain severity level with this name or code already exists',
      );
    }

    return this.prisma.painSeverity.update({
      where: { id },
      data: updatePainSeverityDto,
    });
  }

  async remove(id: string): Promise<PainSeverity> {
    await this.findOne(id);

    return this.prisma.painSeverity.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }
}
