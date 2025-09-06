
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaClient } from '@prisma/client';

async function main() {
  const app: INestApplication = await NestFactory.create(AppModule, { logger: false });
  await app.init();

  // Use Prisma to get or create a facility for tests
  const prisma = new PrismaClient();
  let facility = await prisma.facility.findFirst({ where: { deleted_at: null } });
  if (!facility) {
    const unique = Date.now();
    facility = await prisma.facility.create({
      data: { name: 'E2E Facility', code: `E2E${unique}`, type: 'Hospital' },
    });
  }
  const facilityId = facility.id;
  await prisma.$disconnect();

  // Create admin user
  const adminEmail = 'admin-e2e@test.com';
  const adminPassword = 'Admin@123';
  const adminUserRes = await request(app.getHttpServer())
    .post('/v1/auth/users')
    .send({
      email: adminEmail,
      password: adminPassword,
      first_name: 'Admin',
      last_name: 'E2E',
      phone_number: '+250788000001',
      gender: 'Male',
      facility_id: facilityId,
      role: 'Admin',
    });
  if (!adminUserRes.body || !adminUserRes.body.id) {
    console.error('Failed to create admin user:', adminUserRes.body);
    process.exit(1);
  }

  // Login as admin
  const adminLogin = await request(app.getHttpServer())
    .post('/v1/auth/token')
    .send({ email: adminEmail, password: adminPassword });
  const adminToken = adminLogin.body.access_token;
  if (!adminToken) {
    console.error('Failed to login as admin:', adminLogin.body);
    process.exit(1);
  }

  // Create user
  const userEmail = 'user-e2e@test.com';
  const userPassword = 'User@123';
  const userUserRes = await request(app.getHttpServer())
    .post('/v1/auth/users')
    .send({
      email: userEmail,
      password: userPassword,
      first_name: 'User',
      last_name: 'E2E',
      phone_number: '+250788000002',
      gender: 'Female',
      facility_id: facilityId,
      role: 'FocalPointStaff',
    });
  if (!userUserRes.body || !userUserRes.body.id) {
    console.error('Failed to create user:', userUserRes.body);
    process.exit(1);
  }

  // Login as user
  const userLogin = await request(app.getHttpServer())
    .post('/v1/auth/token')
    .send({ email: userEmail, password: userPassword });
  const userToken = userLogin.body.access_token;
  if (!userToken) {
    console.error('Failed to login as user:', userLogin.body);
    process.exit(1);
  }

  console.log('TEST_ADMIN_TOKEN=' + adminToken);
  console.log('TEST_USER_TOKEN=' + userToken);

  await app.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
