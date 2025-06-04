import { Test, TestingModule } from '@nestjs/testing';
import { PingController } from './ping.controller';

describe('PingController', () => {
  let controller: PingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PingController],
    }).compile();

    controller = module.get<PingController>(PingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('ping', () => {
    it('should return a valid health check response', () => {
      const response = controller.ping();
      
      expect(response).toBeDefined();
      expect(response).toHaveProperty('status');
      expect(response).toHaveProperty('timestamp');
      expect(response).toHaveProperty('uptime');
      expect(response).toHaveProperty('version');
    });

    it('should return status as "ok"', () => {
      const response = controller.ping();
      expect(response.status).toBe('ok');
    });

    it('should return a valid ISO timestamp', () => {
      const response = controller.ping();
      const timestamp = new Date(response.timestamp);
      expect(timestamp instanceof Date).toBe(true);
      expect(timestamp.toString()).not.toBe('Invalid Date');
    });

    it('should return uptime in the correct format', () => {
      const response = controller.ping();
      const uptimeRegex = /^\d+d \d+h \d+m \d+s$/;
      expect(response.uptime).toMatch(uptimeRegex);
    });
  });
});
