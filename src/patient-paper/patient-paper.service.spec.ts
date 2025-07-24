
import { Test, TestingModule } from '@nestjs/testing';
import { PatientPaperService } from './patient-paper.service';
import { PrismaService } from '../prisma/prisma.service';

describe('PatientPaperService', () => {
  let service: PatientPaperService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PatientPaperService, PrismaService],
    }).compile();

    service = module.get<PatientPaperService>(PatientPaperService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    // Clear all relevant tables before each test
    await prisma.$transaction([
      prisma.patient.deleteMany({}),
      prisma.user.deleteMany({}),
      prisma.facility.deleteMany({}),
    ]);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
