import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaClient } from '@prisma/client';

/**
 * E2E: Transfers
 * - Creates two facilities and two users (origin/destination)
 * - Creates a patient in origin facility
 * - Requests a transfer, lists it, accepts it from destination, then activates it from origin
 */
describe('Transfers (e2e)', () => {
  let app: INestApplication;
  const prisma = new PrismaClient();

  let originFacilityId: string;
  let destinationFacilityId: string;
  let originUserToken: string;
  let destinationUserToken: string;
  let patientId: string;
  let transferId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    // Clean minimal tables used in this test to avoid flakiness
    // Use raw SQL to avoid client mismatch on model names
    await prisma.$executeRawUnsafe('DELETE FROM "PatientTransfer"');
    await prisma.$executeRawUnsafe('DELETE FROM "PatientVisit"');
    await prisma.$executeRawUnsafe('DELETE FROM "PatientEnrollment"');
    await prisma.$executeRawUnsafe('DELETE FROM "PatientPalliativeCare"');
    await prisma.$executeRawUnsafe('DELETE FROM "Patient"');
    await prisma.$executeRawUnsafe('DELETE FROM "User"');
    await prisma.$executeRawUnsafe('DELETE FROM "Facility"');

    // Create facilities
    const origin = await prisma.facility.create({
      data: { name: 'Origin Facility', code: 'ORIG001', type: 'Hospital' },
    });
    const dest = await prisma.facility.create({
      data: { name: 'Destination Facility', code: 'DEST001', type: 'Hospital' },
    });
    originFacilityId = origin.id;
    destinationFacilityId = dest.id;

    // Create users via public endpoints to ensure guards/pipes are active
    const adminRes = await request(app.getHttpServer())
      .post('/v1/auth/users')
      .send({
        email: 'origin@test.com',
        password: 'Password@123',
        first_name: 'Origin',
        last_name: 'User',
        phone_number: '+250788123000',
        gender: 'Male',
        facility_id: originFacilityId,
        role: 'FocalPointStaff',
      });
    expect(adminRes.status).toBeLessThan(500); // tolerate 201 or 409 (already exists)

    const destUserRes = await request(app.getHttpServer())
      .post('/v1/auth/users')
      .send({
        email: 'destination@test.com',
        password: 'Password@123',
        first_name: 'Destination',
        last_name: 'User',
        phone_number: '+250788123001',
        gender: 'Female',
        facility_id: destinationFacilityId,
        role: 'FocalPointStaff',
      });
    expect(destUserRes.status).toBeLessThan(500);

    // Login both users
    const originLogin = await request(app.getHttpServer())
      .post('/v1/auth/token')
      .send({ email: 'origin@test.com', password: 'Password@123' });
    expect(originLogin.status).toBe(201);
    originUserToken = originLogin.body?.access_token;
    expect(originUserToken).toBeTruthy();

    const destLogin = await request(app.getHttpServer())
      .post('/v1/auth/token')
      .send({ email: 'destination@test.com', password: 'Password@123' });
    expect(destLogin.status).toBe(201);
    destinationUserToken = destLogin.body?.access_token;
    expect(destinationUserToken).toBeTruthy();

    // Create a patient directly in DB associated with origin facility
    const created = await prisma.patient.create({
      data: {
        createdBy: (
          await prisma.user.findFirstOrThrow({
            where: { email: 'origin@test.com' },
          })
        ).id,
        firstname: 'Test',
        lastname: 'Patient',
        facilityId: originFacilityId,
        gender: 'Male',
      },
    });
    patientId = created.id;
  });

  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  it('rejects bad payloads with validation errors', async () => {
    const res = await request(app.getHttpServer())
      .post(`/v1/transfers/${patientId}/request`)
      .set('Authorization', `Bearer ${originUserToken}`)
      .send({});
    expect(res.status).toBe(400);
  });

  it('creates a transfer request from origin facility', async () => {
    const today = new Date();
    const yyyy = today.getUTCFullYear();
    const mm = String(today.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(today.getUTCDate()).padStart(2, '0');
    const payload = {
      toFacilityId: destinationFacilityId,
      transferDate: `${yyyy}-${mm}-${dd}`,
      transferTime: '10:30',
      notes: 'Needs higher-level care',
      reason: 'Specialist referral',
      urgencyLevel: 'ROUTINE',
      contactPerson: 'Nurse Joy',
      contactPhone: '+250788000999',
    };

    const res = await request(app.getHttpServer())
      .post(`/v1/transfers/${patientId}/request`)
      .set('Authorization', `Bearer ${originUserToken}`)
      .send(payload);
    expect(res.status).toBe(201);
    const data = res.body?.data || res.body;
    expect(data).toBeTruthy();
    transferId = data.id;
    expect(data.status).toBe('REQUESTED');
  });

  it('lists the transfer in outgoing for origin and incoming for destination', async () => {
    const outgoing = await request(app.getHttpServer())
      .get('/v1/transfers/outgoing')
      .set('Authorization', `Bearer ${originUserToken}`);
    expect(outgoing.status).toBe(200);
    expect(Array.isArray(outgoing.body?.data || outgoing.body)).toBe(true);

    const incoming = await request(app.getHttpServer())
      .get('/v1/transfers/incoming')
      .set('Authorization', `Bearer ${destinationUserToken}`);
    expect(incoming.status).toBe(200);
    expect(Array.isArray(incoming.body?.data || incoming.body)).toBe(true);
  });

  it('accepts the transfer from destination facility', async () => {
    const res = await request(app.getHttpServer())
      .post(`/v1/transfers/${transferId}/accept`)
      .set('Authorization', `Bearer ${destinationUserToken}`)
      .send();
    expect(res.status).toBe(201);
    const data = res.body?.data || res.body;
    expect(data.status).toBe('ACCEPTED');
  });

  it('activates the transfer from origin facility', async () => {
    const res = await request(app.getHttpServer())
      .post(`/v1/transfers/${transferId}/activate-here`)
      .set('Authorization', `Bearer ${originUserToken}`)
      .send();
    expect(res.status).toBe(201);
    const updatedPatient = await prisma.patient.findFirstOrThrow({
      where: { id: patientId },
    });
    expect(updatedPatient.facilityId).toBe(destinationFacilityId);
  });
});
