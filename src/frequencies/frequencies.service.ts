import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFrequencyDto } from './dto/create-frequency.dto';
import { UpdateFrequencyDto } from './dto/update-frequency.dto';

@Injectable()
export class FrequenciesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createFrequencyDto: CreateFrequencyDto) {
    if (!createFrequencyDto.name && !createFrequencyDto.code) {
      throw new BadRequestException('Name and code are required');
    }

    const existingFrequency = await this.prisma.frequencies.findFirst({
      where: {
        OR: [
          { code: createFrequencyDto.code },
          { name: createFrequencyDto.name },
        ],
      },
    });
    if (existingFrequency) {
      throw new BadRequestException(
        'Frequency with this code or name already exists',
      );
    }
    return this.prisma.frequencies.create({ data: createFrequencyDto });
  }

  async findAll() {
    return this.prisma.frequencies.findMany({ where: { deleted_at: null } });
  }

  async findOne(id: string) {
    const frequency = await this.prisma.frequencies.findUnique({
      where: { id },
    });
    if (!frequency || frequency.deleted_at) {
      throw new NotFoundException('Frequency not found');
    }
    return frequency;
  }

  async update(id: string, updateFrequencyDto: UpdateFrequencyDto) {
    await this.findOne(id);
    const existingFrequency = await this.prisma.frequencies.findFirst({
      where: {
        OR: [
          { code: updateFrequencyDto.code },
          { name: updateFrequencyDto.name },
        ],
        NOT: { id },
      },
    });

    if (existingFrequency) {
      throw new BadRequestException(
        'Frequency with this code or name already exists',
      );
    }

    if (!updateFrequencyDto.name && !updateFrequencyDto.code) {
      throw new BadRequestException('Name and code are required');
    }

    return this.prisma.frequencies.update({
      where: { id },
      data: updateFrequencyDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.frequencies.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}
