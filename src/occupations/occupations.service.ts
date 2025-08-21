import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOccupationDto } from './dto/create-occupation.dto';
import { UpdateOccupationDto } from './dto/update-occupation.dto';

@Injectable()
export class OccupationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createOccupationDto: CreateOccupationDto) {
    if (!createOccupationDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingOccupation = await this.prisma.occupation.findFirst({
      where: { name: createOccupationDto.name },
    });
    if (existingOccupation) {
      throw new BadRequestException('Occupation with this name already exists');
    }
    return this.prisma.occupation.create({ data: createOccupationDto });
  }

  async findAll() {
    return this.prisma.occupation.findMany({ where: { deleted_at: null } });
  }

  async findOne(id: string) {
    const occupation = await this.prisma.occupation.findUnique({
      where: { id },
    });
    if (!occupation || occupation.deleted_at) {
      throw new NotFoundException('Occupation not found');
    }
    return occupation;
  }

  async update(id: string, updateOccupationDto: UpdateOccupationDto) {
    await this.findOne(id);
    const existingOccupation = await this.prisma.occupation.findFirst({
      where: {
        name: updateOccupationDto.name,
        NOT: { id },
      },
    });

    if (existingOccupation) {
      throw new BadRequestException('Occupation with this name already exists');
    }

    if (!updateOccupationDto.name) {
      throw new BadRequestException('Name is required');
    }

    return this.prisma.occupation.update({
      where: { id },
      data: updateOccupationDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.occupation.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}
