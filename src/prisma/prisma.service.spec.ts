import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service';
import { PrismaClient } from '@prisma/client';

describe('PrismaService', () => {
  let service: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    service = module.get<PrismaService>(PrismaService);
  });

  afterEach(async () => {
    await service.$disconnect();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('onModuleInit', () => {
    it('should connect to the database', async () => {
      // Spy on the $connect method
      const connectSpy = jest.spyOn(service, '$connect');

      // Call onModuleInit
      await service.onModuleInit();

      // Verify that $connect was called
      expect(connectSpy).toHaveBeenCalled();
    });
  });

  describe('onModuleDestroy', () => {
    it('should disconnect from the database', async () => {
      // Spy on the $disconnect method
      const disconnectSpy = jest.spyOn(service, '$disconnect');

      // Call onModuleDestroy
      await service.onModuleDestroy();

      // Verify that $disconnect was called
      expect(disconnectSpy).toHaveBeenCalled();
    });
  });
});
