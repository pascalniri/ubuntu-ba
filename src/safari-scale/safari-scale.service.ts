import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service'; // Adjust path as needed
import {
  CreateSafariScaleOptionDto,
  UpdateSafariScaleOptionDto,
  SafariScaleOptionResponseDto,
  SafariScaleListResponseDto,
} from './dto/safari-scale.dto';

@Injectable()
export class SafariScaleService {
  constructor(private prisma: PrismaService) {}

  async create(
    createDto: CreateSafariScaleOptionDto,
  ): Promise<SafariScaleOptionResponseDto> {
    // Check if animal ID already exists
    const existingOption = await this.prisma.safariScaleOption.findUnique({
      where: { animalId: createDto.animalId },
    });

    if (existingOption) {
      throw new ConflictException(
        `Safari scale option with animal ID '${createDto.animalId}' already exists`,
      );
    }

    const savedOption = await this.prisma.safariScaleOption.create({
      data: {
        ...createDto,
        isActive: createDto.isActive ?? true,
        sortOrder: createDto.sortOrder ?? 0,
      },
    });

    return this.mapToResponseDto(savedOption);
  }

  async findAll(includeInactive = false): Promise<SafariScaleListResponseDto> {
    const where = includeInactive ? {} : { isActive: true };

    const [options, total] = await Promise.all([
      this.prisma.safariScaleOption.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      }),
      this.prisma.safariScaleOption.count({ where }),
    ]);

    return {
      data: options.map((option) => this.mapToResponseDto(option)),
      total,
    };
  }

  async findOne(id: number): Promise<SafariScaleOptionResponseDto> {
    const option = await this.prisma.safariScaleOption.findUnique({
      where: { id },
    });

    if (!option) {
      throw new NotFoundException(
        `Safari scale option with ID ${id} not found`,
      );
    }

    return this.mapToResponseDto(option);
  }

  async findByAnimalId(
    animalId: string,
  ): Promise<SafariScaleOptionResponseDto> {
    const option = await this.prisma.safariScaleOption.findFirst({
      where: {
        animalId,
        isActive: true,
      },
    });

    if (!option) {
      throw new NotFoundException(
        `Safari scale option with animal ID '${animalId}' not found`,
      );
    }

    return this.mapToResponseDto(option);
  }

  async update(
    id: number,
    updateDto: UpdateSafariScaleOptionDto,
  ): Promise<SafariScaleOptionResponseDto> {
    const option = await this.prisma.safariScaleOption.findUnique({
      where: { id },
    });

    if (!option) {
      throw new NotFoundException(
        `Safari scale option with ID ${id} not found`,
      );
    }

    // Check if animal ID is being updated and if it conflicts
    if (updateDto.animalId && updateDto.animalId !== option.animalId) {
      const existingOption = await this.prisma.safariScaleOption.findUnique({
        where: { animalId: updateDto.animalId },
      });

      if (existingOption) {
        throw new ConflictException(
          `Safari scale option with animal ID '${updateDto.animalId}' already exists`,
        );
      }
    }

    const savedOption = await this.prisma.safariScaleOption.update({
      where: { id },
      data: updateDto,
    });

    return this.mapToResponseDto(savedOption);
  }

  async remove(id: number): Promise<void> {
    const option = await this.prisma.safariScaleOption.findUnique({
      where: { id },
    });

    if (!option) {
      throw new NotFoundException(
        `Safari scale option with ID ${id} not found`,
      );
    }

    await this.prisma.safariScaleOption.delete({
      where: { id },
    });
  }

  async softDelete(id: number): Promise<SafariScaleOptionResponseDto> {
    const option = await this.prisma.safariScaleOption.findUnique({
      where: { id },
    });

    if (!option) {
      throw new NotFoundException(
        `Safari scale option with ID ${id} not found`,
      );
    }

    const savedOption = await this.prisma.safariScaleOption.update({
      where: { id },
      data: { isActive: false },
    });

    return this.mapToResponseDto(savedOption);
  }

  async bulkCreate(
    createDtos: CreateSafariScaleOptionDto[],
  ): Promise<SafariScaleListResponseDto> {
    // Check for duplicate animal IDs in the input
    const animalIds = createDtos.map((dto) => dto.animalId);
    const duplicates = animalIds.filter(
      (id, index) => animalIds.indexOf(id) !== index,
    );

    if (duplicates.length > 0) {
      throw new ConflictException(
        `Duplicate animal IDs found in request: ${duplicates.join(', ')}`,
      );
    }

    // Check for existing animal IDs in database
    const existingOptions = await this.prisma.safariScaleOption.findMany({
      where: {
        animalId: {
          in: animalIds,
        },
      },
    });

    if (existingOptions.length > 0) {
      const existingIds = existingOptions.map((option) => option.animalId);
      throw new ConflictException(
        `Safari scale options with animal IDs already exist: ${existingIds.join(', ')}`,
      );
    }

    const dataToCreate = createDtos.map((dto) => ({
      ...dto,
      isActive: dto.isActive ?? true,
      sortOrder: dto.sortOrder ?? 0,
    }));

    // Use a transaction to create all records
    const savedOptions = await this.prisma.$transaction(
      dataToCreate.map((data) =>
        this.prisma.safariScaleOption.create({ data }),
      ),
    );

    return {
      data: savedOptions.map((option) => this.mapToResponseDto(option)),
      total: savedOptions.length,
    };
  }

  private mapToResponseDto(option: any): SafariScaleOptionResponseDto {
    return {
      id: option.id,
      animalId: option.animalId,
      name: option.name,
      description: option.description,
      managementTips: option.managementTips,
      icon: option.icon,
      isActive: option.isActive,
      sortOrder: option.sortOrder,
      createdAt: option.createdAt,
      updatedAt: option.updatedAt,
    };
  }
}
