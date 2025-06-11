import { Test, TestingModule } from '@nestjs/testing';
import { FacilitiesService } from './facilities.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';
import { NotFoundException } from '@nestjs/common';

describe('FacilitiesService', () => {
  let service: FacilitiesService;
  let prismaService: PrismaService;

  const mockFacility = {
    id: '1',
    name: 'Test Facility',
    code: 'TF001',
    type: 'Hospital',
    province: 'Test Province',
    deletedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FacilitiesService,
        {
          provide: PrismaService,
          useValue: {
            facility: {
              create: jest.fn(),
              findMany: jest.fn(),
              findFirst: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<FacilitiesService>(FacilitiesService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new facility', async () => {
      const createFacilityDto: CreateFacilityDto = {
        name: 'Test Facility',
        code: 'TF001',
        type: 'Hospital',
        province: 'Test Province',
      };

      jest.spyOn(prismaService.facility, 'create').mockResolvedValue(mockFacility);

      const result = await service.create(createFacilityDto);
      expect(result).toEqual(mockFacility);
      expect(prismaService.facility.create).toHaveBeenCalledWith({
        data: createFacilityDto,
      });
    });
  });

  describe('findAll', () => {
    it('should return an array of facilities', async () => {
      const mockFacilities = [mockFacility];
      jest.spyOn(prismaService.facility, 'findMany').mockResolvedValue(mockFacilities);

      const result = await service.findAll();
      expect(result).toEqual(mockFacilities);
      expect(prismaService.facility.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a facility by id', async () => {
      jest.spyOn(prismaService.facility, 'findFirst').mockResolvedValue(mockFacility);

      const result = await service.findOne('1');
      expect(result).toEqual(mockFacility);
      expect(prismaService.facility.findFirst).toHaveBeenCalledWith({
        where: { id: '1', deletedAt: null },
      });
    });

    it('should throw NotFoundException if facility not found', async () => {
      jest.spyOn(prismaService.facility, 'findFirst').mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a facility', async () => {
      const updateFacilityDto: UpdateFacilityDto = {
        name: 'Updated Facility',
      };

      const updatedFacility = { ...mockFacility, ...updateFacilityDto };
      jest.spyOn(prismaService.facility, 'update').mockResolvedValue(updatedFacility);
      jest.spyOn(prismaService.facility, 'findFirst').mockResolvedValue(mockFacility);

      const result = await service.update('1', updateFacilityDto);
      expect(result).toEqual(updatedFacility);
      expect(prismaService.facility.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: updateFacilityDto,
      });
    });

    it('should throw NotFoundException if facility not found', async () => {
      jest.spyOn(prismaService.facility, 'findFirst').mockResolvedValue(null);

      await expect(service.update('1', {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft delete a facility', async () => {
      const deletedFacility = { ...mockFacility, deletedAt: new Date() };
      jest.spyOn(prismaService.facility, 'update').mockResolvedValue(deletedFacility);
      jest.spyOn(prismaService.facility, 'findFirst').mockResolvedValue(mockFacility);

      const result = await service.remove('1');
      expect(result).toEqual(deletedFacility);
      expect(prismaService.facility.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { deletedAt: expect.any(Date) },
      });
    });

    it('should throw NotFoundException if facility not found', async () => {
      jest.spyOn(prismaService.facility, 'findFirst').mockResolvedValue(null);

      await expect(service.remove('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('restore', () => {
    it('should restore a soft-deleted facility', async () => {
      const restoredFacility = { ...mockFacility, deletedAt: null };
      jest.spyOn(prismaService.facility, 'update').mockResolvedValue(restoredFacility);
      jest.spyOn(prismaService.facility, 'findFirst').mockResolvedValue({
        ...mockFacility,
        deletedAt: new Date(),
      });

      const result = await service.restore('1');
      expect(result).toEqual(restoredFacility);
      expect(prismaService.facility.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { deletedAt: null },
      });
    });

    it('should throw NotFoundException if facility not found', async () => {
      jest.spyOn(prismaService.facility, 'findFirst').mockResolvedValue(null);

      await expect(service.restore('1')).rejects.toThrow(NotFoundException);
    });
  });
}); 