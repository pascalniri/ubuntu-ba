import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
// import { PrismaService } from './../src/prisma/prisma.service'; // Uncomment if you need DB cleanup

describe('AppController (e2e)', () => {
  let app: INestApplication;
  // let prisma: PrismaService;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // prisma = app.get(PrismaService);
    // await prisma.psychosocialSupportType.deleteMany({});
    // await prisma.transportationMode.deleteMany({});
    // ...cleanup other tables if needed
  });

  afterEach(async () => {
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });
});
