import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let prisma: any;

  beforeEach(() => {
    prisma = {
      patientPalliativeCare: {
        count: jest.fn(),
      },
      user: {
        count: jest.fn(),
      },
      facility: {
        findUnique: jest.fn(),
      },
      patientDeath: {
        findMany: jest.fn(),
      },
      patientVisit: {
        findMany: jest.fn(),
      },
      patient: {
        findMany: jest.fn(),
      },
    };

    service = new DashboardService(prisma);
  });

  describe('getAdminDashboard', () => {
    it('should return logically consistent snapshot counts and changes', async () => {
      prisma.patientPalliativeCare.count
        .mockResolvedValueOnce(20) // current count
        .mockResolvedValueOnce(6) // new this month
        .mockResolvedValueOnce(4); // new last month

      prisma.user.count
        .mockResolvedValueOnce(50) // staff current
        .mockResolvedValueOnce(7) // staff new this month
        .mockResolvedValueOnce(5) // staff new last month
        .mockResolvedValueOnce(10) // reps current
        .mockResolvedValueOnce(2) // reps new this month
        .mockResolvedValueOnce(3); // reps new last month

      const now = Date.now();
      prisma.patientVisit.findMany
        .mockResolvedValueOnce([
          {
            patient_id: 'p-1',
            next_follow_up_date: new Date(now - 5 * 24 * 60 * 60 * 1000),
          },
          {
            patient_id: 'p-2',
            next_follow_up_date: new Date(now - 2 * 24 * 60 * 60 * 1000),
          },
          {
            patient_id: 'p-3',
            next_follow_up_date: new Date(now + 2 * 24 * 60 * 60 * 1000),
          },
        ])
        .mockResolvedValueOnce([
          {
            patient_id: 'p-1',
            next_follow_up_date: new Date(now - 40 * 24 * 60 * 60 * 1000),
          },
          {
            patient_id: 'p-3',
            next_follow_up_date: null,
          },
        ]);

      const result = await service.getAdminDashboard();

      expect(result).toEqual({
        palliativeCarePatients: { count: 20, change: 2 },
        lateFollowUps: { count: 2, change: 1 },
        facilityStaff: { count: 50, change: 2 },
        communityHealthReps: { count: 10, change: -1 },
      });

      expect(prisma.patientVisit.findMany).toHaveBeenCalledTimes(2);
      expect(prisma.patientVisit.findMany).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({
          distinct: ['patient_id'],
          where: expect.objectContaining({
            deleted_at: null,
            patient: { deleted_at: null },
          }),
        }),
      );
    });
  });

  describe('getDataManagerDashboard', () => {
    it('should return facility-scoped stats for the user facility', async () => {
      prisma.patientPalliativeCare.count
        .mockResolvedValueOnce(8)
        .mockResolvedValueOnce(3)
        .mockResolvedValueOnce(1);

      prisma.user.count
        .mockResolvedValueOnce(12)
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(1)
        .mockResolvedValueOnce(0);

      const now = Date.now();
      prisma.patientVisit.findMany
        .mockResolvedValueOnce([
          {
            patient_id: 'p-1',
            next_follow_up_date: new Date(now - 6 * 24 * 60 * 60 * 1000),
          },
          {
            patient_id: 'p-2',
            next_follow_up_date: new Date(now + 2 * 24 * 60 * 60 * 1000),
          },
        ])
        .mockResolvedValueOnce([
          {
            patient_id: 'p-3',
            next_follow_up_date: new Date(now - 40 * 24 * 60 * 60 * 1000),
          },
        ]);

      const result = await service.getDataManagerDashboard({
        facility_id: 'facility-1',
      });

      expect(result).toEqual({
        palliativeCarePatients: { count: 8, change: 2 },
        lateFollowUps: { count: 1, change: 0 },
        facilityStaff: { count: 12, change: 1 },
        communityHealthReps: { count: 5, change: 1 },
      });

      expect(prisma.user.count).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ facility_id: 'facility-1' }),
        }),
      );
    });
  });

  describe('getLostToFollowUpPatients', () => {
    it('should return only patients whose latest visit is overdue beyond threshold', async () => {
      const now = Date.now();
      prisma.patient.findMany.mockResolvedValue([
        {
          id: 'a',
          ubuntuHealthId: 'UH-A',
          emrPatientId: 'EMR-A',
          firstname: 'Alice',
          lastname: 'Recent',
          age: 45,
          gender: 'Female',
          province: 'Kigali',
          created_at: new Date(now - 20 * 24 * 60 * 60 * 1000),
          primaryPhoneNumber: '+250700000001',
          palliative_care: null,
          visits: [
            {
              visit_date: new Date(now - 1 * 24 * 60 * 60 * 1000),
              created_at: new Date(now - 1 * 24 * 60 * 60 * 1000),
              next_follow_up_date: new Date(now + 3 * 24 * 60 * 60 * 1000),
            },
          ],
        },
        {
          id: 'b',
          ubuntuHealthId: 'UH-B',
          emrPatientId: 'EMR-B',
          firstname: 'Bob',
          lastname: 'Late',
          age: 60,
          gender: 'Male',
          province: 'Kigali',
          created_at: new Date(now - 30 * 24 * 60 * 60 * 1000),
          primaryPhoneNumber: '+250700000002',
          palliative_care: { id: 'pc-1' },
          visits: [
            {
              visit_date: new Date(now - 10 * 24 * 60 * 60 * 1000),
              created_at: new Date(now - 10 * 24 * 60 * 60 * 1000),
              next_follow_up_date: new Date(now - 8 * 24 * 60 * 60 * 1000),
            },
          ],
        },
        {
          id: 'c',
          ubuntuHealthId: 'UH-C',
          emrPatientId: 'EMR-C',
          firstname: 'Carol',
          lastname: 'NoDate',
          age: 40,
          gender: 'Female',
          province: 'Kigali',
          created_at: new Date(now - 50 * 24 * 60 * 60 * 1000),
          primaryPhoneNumber: '+250700000003',
          palliative_care: null,
          visits: [
            {
              visit_date: new Date(now - 2 * 24 * 60 * 60 * 1000),
              created_at: new Date(now - 2 * 24 * 60 * 60 * 1000),
              next_follow_up_date: null,
            },
          ],
        },
      ]);

      const result = await service.getLostToFollowUpPatients({}, { role: 'Admin' });

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('b');
      expect(result[0].program).toBe('Palliative Care');
      expect(result[0].daysLate).toBeGreaterThan(0);
    });

    it('should apply facility-aware filters for non-admin users', async () => {
      prisma.patient.findMany.mockResolvedValue([]);

      await service.getLostToFollowUpPatients(
        { region: 'Kigali', search: 'UH-' },
        { role: 'Doctor', facility_id: 'facility-1' },
      );

      expect(prisma.patient.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            deleted_at: null,
            province: 'Kigali',
            OR: expect.arrayContaining([
              expect.objectContaining({
                ubuntuHealthId: expect.objectContaining({
                  contains: 'UH-',
                }),
              }),
            ]),
            AND: expect.arrayContaining([
              expect.objectContaining({
                OR: expect.arrayContaining([
                  { facilityId: 'facility-1' },
                  expect.objectContaining({
                    memberships: expect.objectContaining({
                      some: expect.objectContaining({
                        facilityId: 'facility-1',
                        isCurrent: true,
                      }),
                    }),
                  }),
                ]),
              }),
            ]),
          }),
        }),
      );
    });
  });

  describe('getFacilityPatientOverview', () => {
    it('uses enrollmentDate when present and does not cumulatively carry totalPatients to year end', async () => {
      prisma.patient.findMany
        .mockResolvedValueOnce([
          {
            created_at: new Date('2026-01-15T00:00:00.000Z'),
            enrollmentDate: new Date('2026-03-05T00:00:00.000Z'),
          },
        ])
        .mockResolvedValueOnce([
          {
            created_at: new Date('2026-01-15T00:00:00.000Z'),
            enrollmentDate: new Date('2026-03-05T00:00:00.000Z'),
          },
        ])
        .mockResolvedValueOnce([
          {
            created_at: new Date('2026-01-15T00:00:00.000Z'),
            enrollmentDate: new Date('2026-03-05T00:00:00.000Z'),
          },
        ]);

      prisma.patientDeath.findMany.mockResolvedValue([]);

      const result = await service.getFacilityPatientOverview(
        { facility_id: 'facility-1' },
        2026,
      );

      expect(result[2]).toEqual({
        name: 'Mar',
        totalPatients: 1,
        newCases: 1,
        severePain: 1,
        deaths: 0,
      });
      expect(result[3].totalPatients).toBe(0);
      expect(prisma.patient.findMany).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({
          where: expect.objectContaining({
            facilityId: 'facility-1',
            OR: expect.arrayContaining([
              expect.objectContaining({
                enrollmentDate: expect.objectContaining({
                  gte: expect.any(Date),
                  lte: expect.any(Date),
                }),
              }),
            ]),
          }),
          select: expect.objectContaining({
            created_at: true,
            enrollmentDate: true,
          }),
        }),
      );
    });
  });

  describe('getHmisReport', () => {
    it('returns HMIS rows keyed for the frontend report table', async () => {
      prisma.facility.findUnique.mockResolvedValue({
        id: 'facility-1',
        name: 'Test Hospital',
        type: 'Hospital',
        province: 'Kigali',
        district: 'Gasabo',
      });
      prisma.patient.findMany.mockResolvedValue([
        {
          id: 'patient-1',
          created_at: new Date('2026-03-10T00:00:00.000Z'),
          enrollmentDate: new Date('2026-03-10T00:00:00.000Z'),
          admissionDate: null,
          age: 18,
          dateOfBirth: null,
          gender: 'Female',
          painScore: '8',
          painMedicine: 'Morphine',
          referredFromFacilityId: null,
          outcome: null,
          enrollment: { transferIn: false },
          deathInfo: null,
          PatientTransfer: [],
          visits: [
            {
              visit_type: 'OPD',
              visit_date: new Date('2026-03-11T00:00:00.000Z'),
              created_at: new Date('2026-03-11T00:00:00.000Z'),
              next_follow_up_date: new Date('2026-03-20T00:00:00.000Z'),
            },
            {
              visit_type: 'OPD',
              visit_date: new Date('2026-03-12T00:00:00.000Z'),
              created_at: new Date('2026-03-12T00:00:00.000Z'),
              next_follow_up_date: new Date('2026-03-20T00:00:00.000Z'),
            },
            {
              visit_type: 'OPD',
              visit_date: new Date('2026-03-13T00:00:00.000Z'),
              created_at: new Date('2026-03-13T00:00:00.000Z'),
              next_follow_up_date: new Date('2026-03-20T00:00:00.000Z'),
            },
            {
              visit_type: 'OPD',
              visit_date: new Date('2026-03-14T00:00:00.000Z'),
              created_at: new Date('2026-03-14T00:00:00.000Z'),
              next_follow_up_date: new Date('2026-03-20T00:00:00.000Z'),
            },
          ],
        },
      ]);

      const result = await service.getHmisReport(
        { year: '2026', month: 'March' },
        { facility_id: 'facility-1' },
      );

      expect(result.facility.name).toBe('Test Hospital');
      expect(result.reportingPeriod.month).toBe('March');
      expect(result.rows).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            key: 'newCasesCatchment',
            under20: expect.objectContaining({ female: 1 }),
          }),
          expect.objectContaining({
            key: 'seenFourTimes',
            under20: expect.objectContaining({ female: 1 }),
          }),
          expect.objectContaining({
            key: 'severePain',
            under20: expect.objectContaining({ female: 1 }),
          }),
          expect.objectContaining({
            key: 'severePainMorphine',
            under20: expect.objectContaining({ female: 1 }),
          }),
          expect.objectContaining({
            key: 'referredCommunity',
            under20: expect.objectContaining({ female: 1 }),
          }),
        ]),
      );
    });
  });
});
