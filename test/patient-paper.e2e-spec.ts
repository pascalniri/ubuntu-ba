import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { $Enums } from '@prisma/client';
import * as jwt from 'jsonwebtoken';

describe('PatientPaperController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let token: string;
  let adminToken: string;
  const jwtSecret = 'TESTSECRETKEY01';
  let facilityId: string;
  let user: any;
  let admin: any;
  let otherFacility: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
    prisma = app.get(PrismaService);

    // Clean up all dependent tables before running tests (respect FK order)
    await prisma.patientVisit.deleteMany({});
    await prisma.patientEnrollment.deleteMany({});
    await prisma.patientPalliativeCare.deleteMany({});
    await (prisma as any).patientTransfer?.deleteMany?.({});
    await prisma.patient.deleteMany({});
    await prisma.passwordReset.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.facility.deleteMany({});

    // Use unique codes for each run
    const unique = Date.now();
    facilityId = (
      await prisma.facility.create({
        data: {
          name: 'Test Facility',
          code: `TF${unique}`,
          type: 'Hospital',
          province: 'TestProvince',
        },
      })
    ).id;
    user = await prisma.user.create({
      data: {
        email: `user${unique}@test.com`,
        first_name: 'User',
        last_name: 'Test',
        password: 'pass',
        phone_number: '1234567890',
        gender: 'Male',
        facility_id: facilityId,
        role: $Enums.UserRole.FocalPointStaff,
      },
    });
    admin = await prisma.user.create({
      data: {
        email: `admin${unique}@test.com`,
        first_name: 'Admin',
        last_name: 'Test',
        password: 'pass',
        phone_number: '0987654321',
        gender: 'Male',
        facility_id: facilityId,
        role: $Enums.UserRole.Admin,
      },
    });
    otherFacility = (
      await prisma.facility.create({
        data: {
          name: 'Other Facility',
          code: `OF${unique}`,
          type: 'Clinic',
          province: 'OtherProvince',
        },
      })
    ).id;
    // Generate JWTs for user and admin
    token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        facility_id: user.facility_id,
      },
      jwtSecret,
      { expiresIn: '1h' },
    );
    adminToken = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: admin.role,
        facility_id: admin.facility_id,
      },
      jwtSecret,
      { expiresIn: '1h' },
    );
  });

  afterAll(async () => {
    // Clean up dependent tables first (respect FK order)
    await prisma.patientVisit.deleteMany({});
    await prisma.patientEnrollment.deleteMany({});
    await prisma.patientPalliativeCare.deleteMany({});
    await (prisma as any).patientTransfer?.deleteMany?.({});
    await prisma.patient.deleteMany({});
    await prisma.passwordReset.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.facility.deleteMany({});
    await app.close();
  });

  it('/v1/paper-based-patients (GET) returns paginated list', async () => {
    // Seed a patient
    await prisma.patient.create({
      data: {
        firstname: 'John',
        lastname: 'Doe',
        gender: 'Male',
        createdBy: user.id,
        facilityId,
        registrationSource: 1,
      },
    });
    // Simulate auth by passing user id as header (replace with real JWT if needed)
    const res = await request(app.getHttpServer())
      .get('/v1/paper-based-patients?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.meta).toHaveProperty('total');
  });

  it('/v1/paper-based-patients (GET) filters by firstname', async () => {
    await prisma.patient.create({
      data: {
        firstname: 'Alice',
        lastname: 'Smith',
        gender: 'Female',
        createdBy: user.id,
        facilityId,
        registrationSource: 1,
      },
    });
    const res = await request(app.getHttpServer())
      .get('/v1/paper-based-patients?firstname=Alice')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.data[0].firstname).toBe('Alice');
  });

  it('/v1/paper-based-patients (GET) admin sees all', async () => {
    // Create a patient in another facility
    await prisma.patient.create({
      data: {
        firstname: 'Bob',
        lastname: 'Other',
        gender: 'Male',
        createdBy: admin.id,
        facilityId: otherFacility,
        registrationSource: 1,
      },
    });
    const res = await request(app.getHttpServer())
      .get('/v1/paper-based-patients?firstname=Bob')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(res.body.data[0].firstname).toBe('Bob');
  });
});
