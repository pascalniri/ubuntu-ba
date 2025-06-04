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

  it('should return ping response with correct format', () => {
    const response = controller.ping();
    
    expect(response).toHaveProperty('status', 'ok');
    expect(response).toHaveProperty('timestamp');
    expect(response).toHaveProperty('uptime');
    
    // Verify timestamp is a valid ISO string
    expect(new Date(response.timestamp).toISOString()).toBe(response.timestamp);
    
    // Verify uptime format (e.g., "0d 0h 0m 0s")
    expect(response.uptime).toMatch(/^\d+d \d+h \d+m \d+s$/);
  });
});
