import { Test, TestingModule } from '@nestjs/testing';
import { PatientPaperService } from './patient-paper.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  mockUser,
  mockAdmin,
  mockPatient,
  mockPatientAdmin,
} from './__mocks__/mockData';

describe('PatientPaperService', () => {
  let service: PatientPaperService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientPaperService,
        {
          provide: PrismaService,
          useValue: {
            patient: {
              findMany: jest.fn(),
              count: jest.fn(),
              create: jest.fn(),
              findUnique: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
      ],
    }).compile();
    service = module.get<PatientPaperService>(PatientPaperService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    // nothing
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('returns paginated patients for user facility', async () => {
      (prisma.patient.findMany as jest.Mock).mockResolvedValue([mockPatient]);
      (prisma.patient.count as jest.Mock).mockResolvedValue(1);
      const result = await service.findAll(mockUser, 1, 10);
      expect(prisma.patient.findMany).toHaveBeenCalledWith({
        where: {
          registrationSource: 1,
          facilityId: mockUser.facility_id,
          AND: [],
        },
        skip: 0,
        take: 10,
        orderBy: { created_at: 'desc' },
      });
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('returns all patients for admin (no facility filter)', async () => {
      (prisma.patient.findMany as jest.Mock).mockResolvedValue([
        mockPatient,
        mockPatientAdmin,
      ]);
      (prisma.patient.count as jest.Mock).mockResolvedValue(2);
      const result = await service.findAll(mockAdmin, 1, 10);
      expect(prisma.patient.findMany).toHaveBeenCalledWith({
        where: { registrationSource: 1, AND: [] },
        skip: 0,
        take: 10,
        orderBy: { created_at: 'desc' },
      });
      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(2);
    });

    it('applies search filter', async () => {
      (prisma.patient.findMany as jest.Mock).mockResolvedValue([mockPatient]);
      (prisma.patient.count as jest.Mock).mockResolvedValue(1);
      const filters = { search: 'John' };
      await service.findAll(mockUser, 1, 10, filters);
      expect(prisma.patient.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            AND: [expect.objectContaining({ OR: expect.any(Array) })],
          }),
        }),
      );
    });

    it('applies firstname and gender filters', async () => {
      (prisma.patient.findMany as jest.Mock).mockResolvedValue([mockPatient]);
      (prisma.patient.count as jest.Mock).mockResolvedValue(1);
      const filters = { firstname: 'John', gender: 'Male' };
      await service.findAll(mockUser, 1, 10, filters);
      expect(prisma.patient.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            AND: [
              expect.objectContaining({ firstname: expect.any(Object) }),
              expect.objectContaining({ gender: 'Male' }),
            ],
          }),
        }),
      );
    });
  });

  describe('create', () => {
    it('throws if createdBy is missing', async () => {
      await expect(
        service.create(
          { ...mockPatient, createdBy: undefined, gender: 'Male' } as any,
          mockUser,
        ),
      ).rejects.toThrow();
    });
    it('calls prisma.patient.create and logs audit', async () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();
      (prisma.patient.create as jest.Mock).mockResolvedValue(mockPatient);
      const dto = { ...mockPatient, createdBy: 'user-1', gender: 'Male' };
      const result = await service.create(dto as any, mockUser);
      expect(prisma.patient.create).toHaveBeenCalled();
      expect(spy).toHaveBeenCalledWith(
        expect.stringContaining('created a patient'),
      );
      spy.mockRestore();
      expect(result).toBe(mockPatient);
    });
  });

  describe('remove', () => {
    it('deletes patient if facility matches and logs audit', async () => {
      (prisma.patient.findUnique as jest.Mock).mockResolvedValue(mockPatient);
      (prisma.patient.delete as jest.Mock).mockResolvedValue(mockPatient);
      const spy = jest.spyOn(console, 'log').mockImplementation();
      const result = await service.remove('patient-1', mockUser);
      expect(prisma.patient.delete).toHaveBeenCalledWith({
        where: { id: 'patient-1' },
      });
      expect(spy).toHaveBeenCalledWith(
        expect.stringContaining('deleted patient'),
      );
      spy.mockRestore();
      expect(result).toBe(mockPatient);
    });
    it('throws if patient not found or facility mismatch', async () => {
      (prisma.patient.findUnique as jest.Mock).mockResolvedValue({
        ...mockPatient,
        facilityId: 'other-facility',
      });
      await expect(service.remove('patient-1', mockUser)).rejects.toThrow(
        'Access denied: not your facility',
      );
    });
  });
});
