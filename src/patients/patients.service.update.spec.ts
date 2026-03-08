import { PatientsService } from './patients.service';

describe('PatientsService.update', () => {
  let service: PatientsService;
  let prisma: any;
  let tx: any;

  beforeEach(() => {
    tx = {
      patient: {
        update: jest.fn(),
        findUniqueOrThrow: jest.fn(),
      },
      facility: {
        findUnique: jest.fn(),
      },
      patientFacilityMembership: {
        count: jest.fn(),
        create: jest.fn(),
        updateMany: jest.fn(),
      },
    };

    prisma = {
      patient: {
        findFirst: jest.fn(),
      },
      $transaction: jest.fn(async (cb: any) => cb(tx)),
    };

    service = new PatientsService(prisma);
    jest.spyOn(service, 'findOne').mockResolvedValue({ id: 'patient-1' } as any);
  });

  it('should ignore blank untouched fields and only update selected values', async () => {
    prisma.patient.findFirst.mockResolvedValue({
      id: 'patient-1',
      facilityId: 'facility-1',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
    });

    tx.patient.update.mockResolvedValue({
      id: 'patient-1',
      firstname: 'Updated',
      lastname: 'Existing Lastname',
      province: 'Existing Province',
    });

    const result = await service.update(
      'patient-1',
      {
        firstname: 'Updated',
        lastname: '',
        province: '',
      } as any,
      { role: 'Admin', sub: 'admin-1' },
    );

    expect(result.id).toBe('patient-1');
    expect(tx.patient.update).toHaveBeenCalledWith({
      where: { id: 'patient-1' },
      data: expect.objectContaining({
        firstname: 'Updated',
        updated_at: expect.any(Date),
      }),
    });

    const updateData = tx.patient.update.mock.calls[0][0].data;
    expect(updateData).not.toHaveProperty('lastname');
    expect(updateData).not.toHaveProperty('province');
  });

  it('should clear incompatible ID fields when idType changes', async () => {
    prisma.patient.findFirst.mockResolvedValue({
      id: 'patient-2',
      facilityId: 'facility-1',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
    });

    tx.patient.update.mockResolvedValue({
      id: 'patient-2',
      idType: 'Passport',
      passportNumber: 'P1234567',
      idNumber: null,
    });

    await service.update(
      'patient-2',
      {
        idType: 'Passport',
        passportNumber: 'P1234567',
      } as any,
      { role: 'Admin', sub: 'admin-1' },
    );

    const updateData = tx.patient.update.mock.calls[0][0].data;
    expect(updateData.idType).toBe('Passport');
    expect(updateData.passportNumber).toBe('P1234567');
    expect(updateData.idNumber).toBeNull();
    expect(updateData.applicationNumber).toBeNull();
    expect(updateData.refugeeNumber).toBeNull();
  });

  it('should accept GET-shaped nested payloads for enrollment and palliative care', async () => {
    prisma.patient.findFirst.mockResolvedValue({
      id: 'patient-3',
      facilityId: 'facility-1',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
    });
    tx.patient.update.mockResolvedValue({ id: 'patient-3' });

    const createEnrollmentSpy = jest
      .spyOn(service, 'createEnrollment')
      .mockResolvedValue({} as any);
    const createPalliativeSpy = jest
      .spyOn(service, 'createPalliativeCare')
      .mockResolvedValue({} as any);

    await service.update(
      'patient-3',
      {
        enrollment: {
          enrollmentType: 'New',
          transferIn: false,
          registrationYear: '2026',
          primaryDiagnosis: 'Dx',
          diagnosisDate: new Date('2026-03-01T00:00:00.000Z'),
          diagnosisStage: 'Stage 1',
          secondaryDiagnoses: [],
          ecogScale: 1,
        },
        palliative_care: {
          active_treatments: [],
          visitInfo: [
            {
              visit_type: 'FollowUp',
              next_follow_up_date: new Date('2026-03-15T00:00:00.000Z'),
              notes: 'next',
              visit_sequence_id: 2,
            },
          ],
        },
      } as any,
      { role: 'Admin', sub: 'admin-1' },
    );

    expect(createEnrollmentSpy).toHaveBeenCalledWith(
      'patient-3',
      expect.objectContaining({
        enrollmentInfo: expect.objectContaining({ registrationYear: '2026' }),
      }),
      'admin-1',
      expect.any(Object),
    );
    expect(createPalliativeSpy).toHaveBeenCalledWith(
      'patient-3',
      expect.objectContaining({
        visitInfo: expect.objectContaining({
          visit_type: 'FollowUp',
          visit_sequence_id: 2,
        }),
      }),
      expect.any(Object),
      'admin-1',
    );
  });

  it('should derive facility update from current membership payload', async () => {
    prisma.patient.findFirst.mockResolvedValue({
      id: 'patient-4',
      facilityId: 'facility-1',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
    });
    tx.patient.update.mockResolvedValue({ id: 'patient-4' });
    tx.facility.findUnique.mockResolvedValue({ id: 'facility-2' });

    await service.update(
      'patient-4',
      {
        memberships: [
          { facilityId: 'facility-2', isCurrent: true },
          { facilityId: 'facility-1', isCurrent: false },
        ],
      } as any,
      { role: 'Admin', sub: 'admin-1' },
    );

    const updateData = tx.patient.update.mock.calls[0][0].data;
    expect(updateData.facilityId).toBe('facility-2');
  });
});
