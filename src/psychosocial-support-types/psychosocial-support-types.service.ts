import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePsychosocialSupportTypeDto } from './dto/create-psychosocial-support-type.dto';
import { UpdatePsychosocialSupportTypeDto } from './dto/update-psychosocial-support-type.dto';

@Injectable()
export class PsychosocialSupportTypesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    createPsychosocialSupportTypeDto: CreatePsychosocialSupportTypeDto,
  ) {
    if (!createPsychosocialSupportTypeDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingType = await this.prisma.psychosocialSupportType.findFirst({
      where: { name: createPsychosocialSupportTypeDto.name },
    });
    if (existingType) {
      throw new BadRequestException(
        'Psychosocial support type with this name already exists',
      );
    }
    return this.prisma.psychosocialSupportType.create({
      data: createPsychosocialSupportTypeDto,
    });
  }

  async findAll() {
    return this.prisma.psychosocialSupportType.findMany({
      where: { deleted_at: null },
    });
  }

  async findOne(id: string) {
    const type = await this.prisma.psychosocialSupportType.findUnique({
      where: { id },
    });
    if (!type || type.deleted_at) {
      throw new NotFoundException('Psychosocial support type not found');
    }
    return type;
  }

  async update(
    id: string,
    updatePsychosocialSupportTypeDto: UpdatePsychosocialSupportTypeDto,
  ) {
    await this.findOne(id);
    const existingType = await this.prisma.psychosocialSupportType.findFirst({
      where: {
        name: updatePsychosocialSupportTypeDto.name,
        NOT: { id },
      },
    });

    if (existingType) {
      throw new BadRequestException(
        'Psychosocial support type with this name already exists',
      );
    }

    if (!updatePsychosocialSupportTypeDto.name) {
      throw new BadRequestException('Name is required');
    }

    return this.prisma.psychosocialSupportType.update({
      where: { id },
      data: updatePsychosocialSupportTypeDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.psychosocialSupportType.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}
