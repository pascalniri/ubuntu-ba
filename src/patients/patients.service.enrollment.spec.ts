import { PatientsService } from './patients.service';

describe('PatientsService.createEnrollment', () => {
  let service: PatientsService;
  let prisma: any;

  beforeEach(() => {
    prisma = {
      patient: {
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      patientEnrollment: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      facility: {
        findUnique: jest.fn(),
      },
    };

    service = new PatientsService(prisma);
  });

  it('stores enrollmentDate on the patient during enrollment creation', async () => {
    prisma.patient.findFirst.mockResolvedValue({
      id: 'patient-1',
      deleted_at: null,
    });
    prisma.patientEnrollment.findUnique.mockResolvedValue(null);
    prisma.patientEnrollment.create.mockResolvedValue({
      id: 'enrollment-1',
      patientId: 'patient-1',
      enrollmentType: 'New',
    });

    await service.createEnrollment(
      'patient-1',
      {
        enrollmentInfo: {
          enrollmentType: 'New' as any,
          transferIn: false,
          isSelfReferred: false,
          notReferred: true,
          registrationYear: '2026',
          primaryDiagnosis: 'Breast Cancer',
          diagnosisDate: new Date('2026-03-20T00:00:00.000Z'),
          diagnosisStage: 'Stage II',
          secondaryDiagnoses: [],
          ecogScale: 1,
          enrollmentDate: '2026-03-21T00:00:00.000Z',
        },
      } as any,
      'admin-1',
      { role: 'Admin', sub: 'admin-1' },
    );

    expect(prisma.patient.update).toHaveBeenCalledWith({
      where: { id: 'patient-1' },
      data: {
        enrollmentDate: new Date('2026-03-21T00:00:00.000Z'),
      },
    });
  });
});
