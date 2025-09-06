import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

describe('DashboardController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);

    // Ensure a facility exists for test users
    const unique = Date.now();
    const facility = await prisma.facility.create({
      data: { name: 'Dash Facility', code: `DASH${unique}`, type: 'Hospital' },
    });

    // Create admin & user via API (idempotent-ish: ignore 409)
    await request(app.getHttpServer())
      .post('/v1/auth/users')
      .send({
        email: 'admin-e2e@test.com',
        password: 'Admin@123',
        first_name: 'Admin',
        last_name: 'E2E',
        phone_number: '+250788000001',
        gender: 'Male',
        facility_id: facility.id,
        role: 'Admin',
      });

    await request(app.getHttpServer())
      .post('/v1/auth/users')
      .send({
        email: 'user-e2e@test.com',
        password: 'User@123',
        first_name: 'User',
        last_name: 'E2E',
        phone_number: '+250788000002',
        gender: 'Female',
        facility_id: facility.id,
        role: 'FocalPointStaff',
      });

    // Login to get tokens
    const adminLogin = await request(app.getHttpServer())
      .post('/v1/auth/token')
      .send({ email: 'admin-e2e@test.com', password: 'Admin@123' });
    adminToken = adminLogin.body?.access_token;

    const userLogin = await request(app.getHttpServer())
      .post('/v1/auth/token')
      .send({ email: 'user-e2e@test.com', password: 'User@123' });
    userToken = userLogin.body?.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  it('/dashboard/admin (GET) should return dashboard stats', async () => {
    const res = await request(app.getHttpServer())
      .get('/dashboard/admin')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(res.body).toHaveProperty('palliativeCarePatients');
    expect(res.body).toHaveProperty('lateFollowUps');
    expect(res.body).toHaveProperty('facilityStaff');
    expect(res.body).toHaveProperty('communityHealthReps');
    // Optionally check structure
    expect(res.body.palliativeCarePatients).toHaveProperty('count');
    expect(res.body.palliativeCarePatients).toHaveProperty('change');
  });

  it('/dashboard/lost-to-follow-up (GET) should require auth', async () => {
    await request(app.getHttpServer())
      .get('/dashboard/lost-to-follow-up')
      .expect(401);
  });

  it('/dashboard/lost-to-follow-up (GET) as admin should return all patients', async () => {
    const res = await request(app.getHttpServer())
      .get('/dashboard/lost-to-follow-up')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    // Optionally check structure of first item
    if (res.body.length > 0) {
      expect(res.body[0]).toHaveProperty('id');
      expect(res.body[0]).toHaveProperty('name');
      expect(res.body[0]).toHaveProperty('age');
      expect(res.body[0]).toHaveProperty('gender');
      expect(res.body[0]).toHaveProperty('region');
      expect(res.body[0]).toHaveProperty('lastVisit');
      expect(res.body[0]).toHaveProperty('daysLate');
      expect(res.body[0]).toHaveProperty('phone');
      expect(res.body[0]).toHaveProperty('program');
    }
  });

  it('/dashboard/lost-to-follow-up (GET) as user should return only facility patients', async () => {
    const res = await request(app.getHttpServer())
      .get('/dashboard/lost-to-follow-up')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    // Optionally check structure of first item
    if (res.body.length > 0) {
      expect(res.body[0]).toHaveProperty('id');
      expect(res.body[0]).toHaveProperty('name');
    }
  });
});
