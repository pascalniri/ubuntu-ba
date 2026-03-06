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
});
