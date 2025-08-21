import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupportProviderDto } from './dto/create-support-provider.dto';
import { UpdateSupportProviderDto } from './dto/update-support-provider.dto';

@Injectable()
export class SupportProvidersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createSupportProviderDto: CreateSupportProviderDto) {
    if (!createSupportProviderDto.name) {
      throw new BadRequestException('Name is required');
    }

    const existingProvider = await this.prisma.supportProvider.findFirst({
      where: { name: createSupportProviderDto.name },
    });
    if (existingProvider) {
      throw new BadRequestException(
        'Support provider with this name already exists',
      );
    }
    return this.prisma.supportProvider.create({
      data: createSupportProviderDto,
    });
  }

  async findAll() {
    return this.prisma.supportProvider.findMany({
      where: { deleted_at: null },
    });
  }

  async findOne(id: string) {
    const provider = await this.prisma.supportProvider.findUnique({
      where: { id },
    });
    if (!provider || provider.deleted_at) {
      throw new NotFoundException('Support provider not found');
    }
    return provider;
  }

  async update(id: string, updateSupportProviderDto: UpdateSupportProviderDto) {
    await this.findOne(id);
    const existingProvider = await this.prisma.supportProvider.findFirst({
      where: {
        name: updateSupportProviderDto.name,
        NOT: { id },
      },
    });

    if (existingProvider) {
      throw new BadRequestException(
        'Support provider with this name already exists',
      );
    }

    if (!updateSupportProviderDto.name) {
      throw new BadRequestException('Name is required');
    }

    return this.prisma.supportProvider.update({
      where: { id },
      data: updateSupportProviderDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.supportProvider.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}
