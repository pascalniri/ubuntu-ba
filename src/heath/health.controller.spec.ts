import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return health response with correct format', () => {
    const response = controller.health();

    expect(response).toHaveProperty('status', 'healthy');
    expect(response).toHaveProperty('timestamp');
    expect(response).toHaveProperty('uptime');

    // Verify timestamp is a valid ISO string
    expect(new Date(response.timestamp).toISOString()).toBe(response.timestamp);

    // Verify uptime format (e.g., "0d 0h 0m 0s")
    expect(response.uptime).toMatch(/^\d+d \d+h \d+m \d+s$/);
  });
});
