import { Test, TestingModule } from '@nestjs/testing';
import { FacilitiesController } from './facilities.controller';
import { FacilitiesService } from './facilities.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';
import { PrismaClient } from '@prisma/client';

describe('FacilitiesController', () => {
  let controller: FacilitiesController;
  let service: FacilitiesService;

  const mockUser = {
    id: '1',
    email: 'test@example.com',
    first_name: 'Test',
    last_name: 'User',
    role: 'Admin' as const,
  };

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
      controllers: [FacilitiesController],
      providers: [
        {
          provide: FacilitiesService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
            restore: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<FacilitiesController>(FacilitiesController);
    service = module.get<FacilitiesService>(FacilitiesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new facility', async () => {
      const createFacilityDto: CreateFacilityDto = {
        name: 'Test Facility',
        code: 'TF001',
        type: 'Hospital',
        province: 'Test Province',
      };

      jest.spyOn(service, 'create').mockResolvedValue(mockFacility);

      const result = await controller.create({ user: mockUser }, createFacilityDto);
      expect(result).toEqual(mockFacility);
      expect(service.create).toHaveBeenCalledWith(createFacilityDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of facilities', async () => {
      const mockFacilities = [mockFacility];
      jest.spyOn(service, 'findAll').mockResolvedValue(mockFacilities);

      const result = await controller.findAll();
      expect(result).toEqual(mockFacilities);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a facility by id', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockFacility);

      const result = await controller.findOne('1');
      expect(result).toEqual(mockFacility);
      expect(service.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('update', () => {
    it('should update a facility', async () => {
      const updateFacilityDto: UpdateFacilityDto = {
        name: 'Updated Facility',
      };

      const updatedFacility = { ...mockFacility, ...updateFacilityDto };
      jest.spyOn(service, 'update').mockResolvedValue(updatedFacility);

      const result = await controller.update({ user: mockUser }, '1', updateFacilityDto);
      expect(result).toEqual(updatedFacility);
      expect(service.update).toHaveBeenCalledWith('1', updateFacilityDto);
    });
  });

  describe('remove', () => {
    it('should remove a facility', async () => {
      const deletedFacility = { ...mockFacility, deletedAt: new Date() };
      jest.spyOn(service, 'remove').mockResolvedValue(deletedFacility);

      const result = await controller.remove({ user: mockUser }, '1');
      expect(result).toEqual(deletedFacility);
      expect(service.remove).toHaveBeenCalledWith('1');
    });
  });

  describe('restore', () => {
    it('should restore a facility', async () => {
      const restoredFacility = { ...mockFacility, deletedAt: null };
      jest.spyOn(service, 'restore').mockResolvedValue(restoredFacility);

      const result = await controller.restore({ user: mockUser }, '1');
      expect(result).toEqual(restoredFacility);
      expect(service.restore).toHaveBeenCalledWith('1');
    });
  });
}); 