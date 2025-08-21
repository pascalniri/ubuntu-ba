import { Test, TestingModule } from '@nestjs/testing';
import { LookupsController } from './lookups.controller';
import { LookupsService } from './lookups.service';
import { ROLES } from './constants/roles.constants';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { NotFoundException } from '@nestjs/common';
import { MedicinesService } from '../medicines/medicines.service';
import { DiagnosesService } from '../diagnoses/diagnoses.service';
import { TraditionalMedicinesService } from '../traditional-medicines/traditional-medicines.service';
import { SymptomsService } from '../symptoms/symptoms.service';
import { TerminalSymptomsService } from '../terminal-symptoms/terminal-symptoms.service';
import { DiagnosisStagesService } from '../diagnosis-stages/diagnosis-stages.service';
import { PainSeverityService } from '../pain-severity/pain-severity.service';
import { FrequenciesService } from '../frequencies/frequencies.service';
import { SupportProvidersService } from '../support-providers/support-providers.service';
import { PsychosocialSupportTypesService } from '../psychosocial-support-types/psychosocial-support-types.service';
import { TransportationModesService } from '../transportation-modes/transportation-modes.service';
import { OccupationsService } from '../occupations/occupations.service';
import { InterventionsService } from '../interventions/interventions.service';

describe('LookupsController', () => {
  let controller: LookupsController;
  let service: LookupsService;
  let prismaService: PrismaService;
  let medicinesService: MedicinesService;
  let diagnosesService: DiagnosesService;
  let traditionalMedicinesService: TraditionalMedicinesService;
  let symptomsService: SymptomsService;
  let terminalSymptomsService: TerminalSymptomsService;
  let diagnosisStagesService: DiagnosisStagesService;
  let painSeverityService: PainSeverityService;
  let frequenciesService: FrequenciesService;
  let supportProvidersService: SupportProvidersService;
  let psychosocialSupportTypesService: PsychosocialSupportTypesService;
  let transportationModesService: TransportationModesService;
  let occupationsService: OccupationsService;
  let interventionsService: InterventionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [LookupsController],
      providers: [
        LookupsService,
        MedicinesService,
        DiagnosesService,
        TraditionalMedicinesService,
        SymptomsService,
        TerminalSymptomsService,
        DiagnosisStagesService,
        PainSeverityService,
        FrequenciesService,
        SupportProvidersService,
        PsychosocialSupportTypesService,
        TransportationModesService,
        OccupationsService,
        InterventionsService,
      ],
    }).compile();

    controller = module.get<LookupsController>(LookupsController);
    service = module.get<LookupsService>(LookupsService);
    prismaService = module.get<PrismaService>(PrismaService);
    medicinesService = module.get<MedicinesService>(MedicinesService);
    diagnosesService = module.get<DiagnosesService>(DiagnosesService);
    traditionalMedicinesService = module.get<TraditionalMedicinesService>(
      TraditionalMedicinesService,
    );
    symptomsService = module.get<SymptomsService>(SymptomsService);
    terminalSymptomsService = module.get<TerminalSymptomsService>(
      TerminalSymptomsService,
    );
    diagnosisStagesService = module.get<DiagnosisStagesService>(
      DiagnosisStagesService,
    );
    painSeverityService = module.get<PainSeverityService>(PainSeverityService);
    frequenciesService = module.get<FrequenciesService>(FrequenciesService);
    supportProvidersService = module.get<SupportProvidersService>(
      SupportProvidersService,
    );
    psychosocialSupportTypesService =
      module.get<PsychosocialSupportTypesService>(
        PsychosocialSupportTypesService,
      );
    transportationModesService = module.get<TransportationModesService>(
      TransportationModesService,
    );
    occupationsService = module.get<OccupationsService>(OccupationsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getCountries', () => {
    it('should return an array of countries', () => {
      const result = controller.getCountries();
      expect(result).toHaveLength(245);
    });
  });

  describe('getRoles', () => {
    it('should return the actual roles from the system', () => {
      const result = controller.getRoles();

      expect(result).toEqual(ROLES);
      expect(result).toHaveLength(9); // We now have 9 roles in the system
    });
  });

  describe('getFacilities', () => {
    it('should return an array of facilities', async () => {
      await prismaService.facility.createMany({
        data: [
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
          {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: faker.helpers.arrayElement([
              'Hospital',
              'Clinic',
              'Health Center',
            ]),
            province: faker.location.state(),
          },
        ],
      });

      const result = await controller.getFacilities();
      expect(result.length).toBeGreaterThanOrEqual(5);
    });
  });

  describe('getProvinces', () => {
    it('should return an array of provinces', () => {
      const result = controller.getProvinces();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
    });
  });

  describe('getDistricts', () => {
    it('should return an array of districts', () => {
      const result = controller.getDistricts();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
    });
  });

  describe('getProvinceDistricts', () => {
    it('should return districts for a given province', () => {
      const result = controller.getProvinceDistricts('Kigali');
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
    });

    it('should throw NotFoundException when no districts found', () => {
      expect(() => controller.getProvinceDistricts('InvalidProvince')).toThrow(
        NotFoundException,
      );
    });
  });

  describe('getSectors', () => {
    it('should return an array of sectors', () => {
      const result = controller.getSectors();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
    });
  });

  describe('getProvinceDistrictSectors', () => {
    it('should return sectors for a given province and district', () => {
      const result = controller.getProvinceDistrictSectors('Kigali', 'Gasabo');
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
    });

    it('should throw NotFoundException when no sectors found', () => {
      expect(() =>
        controller.getProvinceDistrictSectors(
          'InvalidProvince',
          'InvalidDistrict',
        ),
      ).toThrow(NotFoundException);
    });
  });

  describe('getCells', () => {
    it('should return an array of cells', () => {
      const result = controller.getCells();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
    });
  });

  describe('getSectorCells', () => {
    it('should return cells for a given province, district and sector', () => {
      const result = controller.getSectorCells('Kigali', 'Gasabo', 'Kacyiru');
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
    });

    it('should throw NotFoundException when no cells found', () => {
      expect(() =>
        controller.getSectorCells(
          'InvalidProvince',
          'InvalidDistrict',
          'InvalidSector',
        ),
      ).toThrow(NotFoundException);
    });
  });

  describe('getVillages', () => {
    it('should return an array of villages', () => {
      const result = controller.getVillages();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
    });
  });

  describe('getCellVillages', () => {
    it('should return villages for a given province, district, sector and cell', () => {
      const result = controller.getCellVillages(
        'Kigali',
        'Kicukiro',
        'Kagarama',
        'Muyange',
      );
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('name');
    });

    it('should throw NotFoundException when no villages found', () => {
      expect(() =>
        controller.getCellVillages(
          'InvalidProvince',
          'InvalidDistrict',
          'InvalidSector',
          'InvalidCell',
        ),
      ).toThrow(NotFoundException);
    });
  });

  describe('getMedicines', () => {
    it('should return an array of medicines', async () => {
      // Create some test medicines
      await prismaService.medicine.createMany({
        data: [
          {
            name: faker.commerce.productName(),
          },
          {
            name: faker.commerce.productName(),
          },
        ],
      });

      const result = await controller.getMedicines();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(2);
    });

    it('should return empty array when no medicines exist', async () => {
      // Delete all medicines
      await prismaService.medicine.deleteMany();

      const result = await controller.getMedicines();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('getDiagnoses', () => {
    it('should return an array of diagnoses', async () => {
      // Create some test medicines
      await prismaService.diagnosis.createMany({
        data: [
          {
            code: faker.string.alphanumeric(6).toUpperCase(),
            label: faker.commerce.productName(),
          },
          {
            code: faker.string.alphanumeric(6).toUpperCase(),
            label: faker.commerce.productName(),
          },
        ],
      });

      const result = await controller.getDiagnoses();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty array when no diagnoses exist', async () => {
      await prismaService.diagnosis.deleteMany();
      const result = await controller.getDiagnoses();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('getTraditionalMedicines', () => {
    it('should return an array of traditional medicines', async () => {
      const result = await controller.getTraditionalMedicines();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getSymptoms', () => {
    it('should return an array of symptoms', async () => {
      const result = await controller.getSymptoms();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getTerminalSymptoms', () => {
    it('should return an array of terminal symptoms', async () => {
      const result = await controller.getTerminalSymptoms();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getDiagnosisStages', () => {
    it('should return an array of diagnosis stages', async () => {
      const result = await controller.getDiagnosisStages();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getPainSeverity', () => {
    it('should return an array of pain severity levels', async () => {
      const result = await controller.getPainSeverity();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getFrequencies', () => {
    it('should return an array of frequencies', async () => {
      const result = await controller.getFrequencies();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getSupportProviders', () => {
    it('should return an array of support providers', async () => {
      const result = await controller.getSupportProviders();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getPsychosocialSupportTypes', () => {
    it('should return an array of psychosocial support types', async () => {
      const result = await controller.getPsychosocialSupportTypes();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getTransportationModes', () => {
    it('should return an array of transportation modes', async () => {
      const result = await controller.getTransportationModes();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getOccupations', () => {
    it('should return an array of occupations', async () => {
      const result = await controller.getOccupations();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getInterventions', () => {
    it('should return an array of interventions', async () => {
      const result = await controller.getInterventions();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
