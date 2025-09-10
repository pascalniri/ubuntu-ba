import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';

const allowedSupervisors: Record<string, string | null> = {
  'Provincial Hospital': null,
  'District Hospital': 'Provincial Hospital',
  'Health Center': 'District Hospital',
  'Health Post': 'Health Center',
  'Palliative Care Facility': 'Provincial Hospital',
};
async function validateSupervisor(
  type: string,
  supervisedByFacilityId: string | undefined,
  prisma: any,
) {
  const supervisorType = allowedSupervisors[type] ?? null;
  if (!supervisedByFacilityId) return undefined;
  if (!supervisorType)
    throw new ConflictException('This facility type cannot have a supervisor.');
  const supervisor = await prisma.facility.findUnique({
    where: { id: supervisedByFacilityId },
    select: { id: true, type: true },
  });
  if (!supervisor) throw new ConflictException('Supervisor facility not found.');
  if (supervisor.type.trim().toLowerCase() !== supervisorType.trim().toLowerCase())
    throw new ConflictException(`Supervisor must be a ${supervisorType}.`);
  // For creation, the new facility does not have an ID yet, so this check is not needed
  return { supervisedBy: { connect: { id: supervisor.id } } };
}

@Injectable()
export class FacilitiesService {
  // Return only facilities supervised by a given facility
  async findSupervisedFacilities(supervisorFacilityId: string) {
    const result = await this.prisma.facility.findMany({
      where: {
        supervisedByFacilityId: supervisorFacilityId,
        deleted_at: null,
      },
      orderBy: {
        name: 'asc',
      },
    });
    // Log the query result for debugging
    // eslint-disable-next-line no-console
    console.log(`findSupervisedFacilities for supervisorFacilityId=${supervisorFacilityId}:`, result);
    return result;
  }
  constructor(private prisma: PrismaService) {}

  async create(createFacilityDto: CreateFacilityDto) {
    // Check if facility with same code exists (including soft-deleted ones)
    const existingFacility = await this.prisma.facility.findFirst({
      where: {
        code: createFacilityDto.code,
      },
    });

    if (existingFacility) {
      if (existingFacility.deleted_at) {
        throw new ConflictException(
          `A facility with code ${createFacilityDto.code} was previously deleted. Please use a different code or restore the existing facility.`,
        );
      }
      throw new ConflictException(
        `Facility with code ${createFacilityDto.code} already exists`,
      );
    }

    // Supervisor validation and connect
    const supervisedByConnect = await validateSupervisor(
      createFacilityDto.type,
      createFacilityDto.supervisedByFacilityId,
      this.prisma,
    );
    // Remove supervisedByFacilityId from data
    const { supervisedByFacilityId, ...facilityData } = createFacilityDto;
    return this.prisma.facility.create({
      data: {
        ...facilityData,
        ...(supervisedByConnect || {}),
      },
    });
  }

  async findAll() {
    return this.prisma.facility.findMany({
      where: {
        deleted_at: null,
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
        deleted_at: null,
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
        if (existingFacility.deleted_at) {
          throw new ConflictException(
            `A facility with code ${updateFacilityDto.code} was previously deleted. Please use a different code or restore the existing facility.`,
          );
        }
        throw new ConflictException(
          `Facility with code ${updateFacilityDto.code} already exists`,
        );
      }
    }

    // Supervisor validation and connect
    const supervisedByConnect = await validateSupervisor(
      updateFacilityDto.type ?? "",
      updateFacilityDto.supervisedByFacilityId,
      this.prisma,
    );
    // Remove supervisedByFacilityId from data
    const { supervisedByFacilityId, ...facilityData } = updateFacilityDto;
    return this.prisma.facility.update({
      where: { id },
      data: {
        ...facilityData,
        ...(supervisedByConnect || {}),
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    const facilityWithUsers = await this.prisma.facility.findFirst({
      where: {
        id,
        deleted_at: null,
      },
      include: {
        users: true,
      },
    });

    if (
      facilityWithUsers &&
      facilityWithUsers.users &&
      facilityWithUsers.users.length > 0
    ) {
      throw new ConflictException(
        'Cannot delete facility with associated users',
      );
    }

    return this.prisma.facility.update({
      where: { id },
      data: {
        deleted_at: new Date(),
      },
    });
  }

  async restore(id: string) {
    const facility = await this.prisma.facility.findFirst({
      where: {
        id,
        deleted_at: { not: null },
      },
    });

    if (!facility) {
      throw new NotFoundException(`No deleted facility found with ID ${id}`);
    }

    return this.prisma.facility.update({
      where: { id },
      data: {
        deleted_at: null,
      },
    });
  }
}
