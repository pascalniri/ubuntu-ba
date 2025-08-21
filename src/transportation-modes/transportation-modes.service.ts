import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransportationModeDto } from './dto/create-transportation-mode.dto';
import { UpdateTransportationModeDto } from './dto/update-transportation-mode.dto';

@Injectable()
export class TransportationModesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createTransportationModeDto: CreateTransportationModeDto) {
    if (!createTransportationModeDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingMode = await this.prisma.transportationMode.findFirst({
      where: { name: createTransportationModeDto.name },
    });
    if (existingMode) {
      throw new BadRequestException(
        'Transportation mode with this name already exists',
      );
    }
    return this.prisma.transportationMode.create({
      data: createTransportationModeDto,
    });
  }

  async findAll() {
    return this.prisma.transportationMode.findMany({
      where: { deleted_at: null },
    });
  }

  async findOne(id: string) {
    const mode = await this.prisma.transportationMode.findUnique({
      where: { id },
    });
    if (!mode || mode.deleted_at) {
      throw new NotFoundException('Transportation mode not found');
    }
    return mode;
  }

  async update(
    id: string,
    updateTransportationModeDto: UpdateTransportationModeDto,
  ) {
    await this.findOne(id);
    const existingMode = await this.prisma.transportationMode.findFirst({
      where: {
        name: updateTransportationModeDto.name,
        NOT: { id },
      },
    });

    if (existingMode) {
      throw new BadRequestException(
        'Transportation mode with this name already exists',
      );
    }

    if (!updateTransportationModeDto.name) {
      throw new BadRequestException('Name is required');
    }

    return this.prisma.transportationMode.update({
      where: { id },
      data: updateTransportationModeDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.transportationMode.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}
