import { DashboardService } from './dashboard.service';

describe('DashboardService.getDetailedAnalytics', () => {
  let service: DashboardService;
  let prisma: any;

  beforeEach(() => {
    prisma = {
      diagnosis: {
        findMany: jest.fn(),
      },
      patient: {
        findMany: jest.fn(),
      },
    };

    service = new DashboardService(prisma);
  });

  it('counts cancer patients when linked diagnosis is marked isCancer=true', async () => {
    prisma.patient.findMany.mockResolvedValue([
      {
        id: 'patient-1',
        created_at: new Date('2026-03-10T00:00:00.000Z'),
        enrollmentDate: new Date('2026-03-11T00:00:00.000Z'),
        admissionDate: null,
        enrollment: null,
        painSeverity: null,
        deathInfo: null,
        PatientTransfer: [],
        visits: [],
        facility: null,
        memberships: [],
        cancerDiagnosis: {
          label: 'Breast Cancer',
          isCancer: true,
          ncdCategory: null,
        },
        freeTextDiagnosis: null,
        painScore: '8',
        painMedicine: 'Morphine',
        outcome: null,
        status: 'active',
        age: 45,
        gender: 'Female',
        referredFromFacilityId: null,
        latitude: null,
        longitude: null,
      },
    ]);
    prisma.diagnosis.findMany.mockResolvedValue([]);

    const result = await service.getDetailedAnalytics({ year: '2026' } as any);

    expect(result.ncd.total).toBe(1);
    expect(result.ncd.categories.find((item) => item.key === 'cancer')?.count).toBe(
      1,
    );
    expect(result.ncd.cancerTypes).toEqual(
      expect.arrayContaining([{ name: 'Breast', value: 1 }]),
    );
  });
});
