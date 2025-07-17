import { Test, TestingModule } from '@nestjs/testing';
import { PatientPaperController } from './patient-paper.controller';
import { PatientPaperService } from './patient-paper.service';

describe('PatientPaperController', () => {
  let controller: PatientPaperController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PatientPaperController],
      providers: [PatientPaperService],
    }).compile();

    controller = module.get<PatientPaperController>(PatientPaperController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
