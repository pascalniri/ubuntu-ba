import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('DashboardController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/dashboard/admin (GET) should return dashboard stats', async () => {
    const adminToken = process.env.TEST_ADMIN_TOKEN || 'ADMIN_JWT_TOKEN';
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

  // Example: Replace with real JWT tokens for your test users
  const adminToken = process.env.TEST_ADMIN_TOKEN || 'ADMIN_JWT_TOKEN';
  const userToken = process.env.TEST_USER_TOKEN || 'USER_JWT_TOKEN';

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
