import { Test, TestingModule } from '@nestjs/testing';
import { PatientPaperController } from './patient-paper.controller';
import { PatientPaperService } from './patient-paper.service';
import {
  mockUser,
  mockAdmin,
  mockPatient,
  mockPatientAdmin,
} from './__mocks__/mockData';
import { Gender } from '@prisma/client';

describe('PatientPaperController', () => {
  let controller: PatientPaperController;
  let service: PatientPaperService;

  beforeEach(async () => {
    const mockService = {
      findAll: jest.fn(),
      create: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PatientPaperController],
      providers: [{ provide: PatientPaperService, useValue: mockService }],
    }).compile();
    controller = module.get<PatientPaperController>(PatientPaperController);
    service = module.get<PatientPaperService>(PatientPaperService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('calls service.findAll with user and pagination', async () => {
      (service.findAll as jest.Mock).mockResolvedValue({
        data: [mockPatient],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      });
      const req = { user: mockUser };
      const query = { page: 1, limit: 10 };
      const result = await controller.findAll(req, query);
      expect(service.findAll).toHaveBeenCalledWith(mockUser, 1, 10, {});
      expect(result.data).toHaveLength(1);
    });
    it('calls service.findAll as admin', async () => {
      (service.findAll as jest.Mock).mockResolvedValue({
        data: [mockPatient, mockPatientAdmin],
        meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
      });
      const req = { user: mockAdmin };
      const query = { page: 1, limit: 10 };
      const result = await controller.findAll(req, query);
      expect(service.findAll).toHaveBeenCalledWith(mockAdmin, 1, 10, {});
      expect(result.data).toHaveLength(2);
    });
    it('calls service.findAll with filters', async () => {
      (service.findAll as jest.Mock).mockResolvedValue({
        data: [mockPatient],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      });
      const req = { user: mockUser };
      const query = { page: 1, limit: 10, search: 'John', gender: Gender.Male };
      const result = await controller.findAll(req, query);
      expect(service.findAll).toHaveBeenCalledWith(mockUser, 1, 10, {
        search: 'John',
        gender: Gender.Male,
      });
      expect(result.data).toHaveLength(1);
    });
  });

  describe('create', () => {
    it('calls service.create with dto and user', async () => {
      (service.create as jest.Mock).mockResolvedValue(mockPatient);
      const req = { user: mockUser };
      const dto = { ...mockPatient, createdBy: 'user-1', gender: 'Male' };
      const result = await controller.create(dto as any, req);
      expect(service.create).toHaveBeenCalledWith(dto, mockUser);
      expect(result).toBe(mockPatient);
    });
  });

  describe('findOne', () => {
    it('calls service.findOne with id and user', async () => {
      (service.findOne as jest.Mock).mockResolvedValue(mockPatient);
      const req = { user: mockUser };
      const result = await controller.findOne('patient-1', req);
      expect(service.findOne).toHaveBeenCalledWith('patient-1', mockUser);
      expect(result).toBe(mockPatient);
    });
  });

  describe('remove', () => {
    it('calls service.remove with id and user', async () => {
      (service.remove as jest.Mock).mockResolvedValue(mockPatient);
      const req = { user: mockUser };
      const result = await controller.remove('patient-1', req);
      expect(service.remove).toHaveBeenCalledWith('patient-1', mockUser);
      expect(result).toBeUndefined();
    });
  });
});
