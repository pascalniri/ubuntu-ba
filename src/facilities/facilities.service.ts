import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';

@Injectable()
export class FacilitiesService {
  constructor(private prisma: PrismaService) {}

  async create(createFacilityDto: CreateFacilityDto) {
    // Check if facility with same code exists (including soft-deleted ones)
    const existingFacility = await this.prisma.facility.findFirst({
      where: {
        code: createFacilityDto.code,
      },
    });

    if (existingFacility) {
      if (existingFacility.deletedAt) {
        throw new ConflictException(
          `A facility with code ${createFacilityDto.code} was previously deleted. Please use a different code or restore the existing facility.`,
        );
      }
      throw new ConflictException(
        `Facility with code ${createFacilityDto.code} already exists`,
      );
    }

    return this.prisma.facility.create({
      data: createFacilityDto,
    });
  }

  async findAll() {
    return this.prisma.facility.findMany({
      where: {
        deletedAt: null,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const facility = await this.prisma.facility.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!facility) {
      throw new NotFoundException(`Facility with ID ${id} not found`);
    }

    return facility;
  }

  async update(id: string, updateFacilityDto: UpdateFacilityDto) {
    await this.findOne(id);

    if (updateFacilityDto.code) {
      const existingFacility = await this.prisma.facility.findFirst({
        where: {
          code: updateFacilityDto.code,
          id: { not: id },
        },
      });

      if (existingFacility) {
        if (existingFacility.deletedAt) {
          throw new ConflictException(
            `A facility with code ${updateFacilityDto.code} was previously deleted. Please use a different code or restore the existing facility.`,
          );
        }
        throw new ConflictException(
          `Facility with code ${updateFacilityDto.code} already exists`,
        );
      }
    }

    return this.prisma.facility.update({
      where: { id },
      data: updateFacilityDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    const facilityWithUsers = await this.prisma.facility.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        users: true,
      },
    });

    if (!facilityWithUsers) {
      throw new NotFoundException(`Facility with ID ${id} not found`);
    }

    if (facilityWithUsers.users && facilityWithUsers.users.length > 0) {
      throw new ConflictException(
        'Cannot delete facility with associated users',
      );
    }

    return this.prisma.facility.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async restore(id: string) {
    const facility = await this.prisma.facility.findFirst({
      where: {
        id,
        deletedAt: { not: null },
      },
    });

    if (!facility) {
      throw new NotFoundException(`No deleted facility found with ID ${id}`);
    }

    return this.prisma.facility.update({
      where: { id },
      data: {
        deletedAt: null,
      },
    });
  }
}
