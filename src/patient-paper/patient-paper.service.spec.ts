import { Test, TestingModule } from '@nestjs/testing';
import { PatientPaperService } from './patient-paper.service';

describe('PatientPaperService', () => {
  let service: PatientPaperService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PatientPaperService],
    }).compile();

    service = module.get<PatientPaperService>(PatientPaperService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
