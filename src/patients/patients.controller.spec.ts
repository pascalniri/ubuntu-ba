import { Test, TestingModule } from '@nestjs/testing';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';
import { PrismaService } from '../prisma/prisma.service';
import { faker } from '@faker-js/faker';
import {
  IdType,
  Gender,
  UserRole,
  SettlementArea,
  ElectricityAccess,
  HIVStatus,
  VisitType,
  MaritalStatus,
  EnrollmentType,
} from '@prisma/client';
import { PrismaModule } from '../prisma/prisma.module';
import { PatientsModule } from './patients.module';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateVisitDto } from './dto/update-visit.dto';
import { NotFoundException } from '@nestjs/common';

describe('PatientsController (Integration)', () => {
  let controller: PatientsController;
  let prisma: PrismaService;
  let testPatientId: string;
  let testVisitId: string;
  let testUser: any;
  let adminReq: any;

  // Helper function to create mock request object
  const createMockRequest = () => ({
    user: { sub: testUser.id, role: 'Admin', facility_id: null },
  });

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, PatientsModule],
      controllers: [PatientsController],
      providers: [PatientsService, PrismaService],
    }).compile();

    controller = module.get<PatientsController>(PatientsController);
    prisma = module.get<PrismaService>(PrismaService);

    // Create a test user
    testUser = await prisma.user.create({
      data: {
        email: faker.internet.email(),
        password: faker.internet.password(),
        first_name: faker.person.firstName(),
        last_name: faker.person.lastName(),
        phone_number: faker.phone.number(),
        gender: Gender.Male,
        role: UserRole.Admin,
        is_active: true,
        facility: {
          create: {
            name: faker.company.name(),
            code: faker.string.alphanumeric(6).toUpperCase(),
            type: 'Hospital',
            province: faker.location.state(),
          },
        },
      },
    });

    adminReq = {
      user: { sub: testUser.id, role: 'Admin', facility_id: null },
    } as const;
    // Avoid mass delete that violates FK constraints; rely on unique generated identifiers per test instead.
    // Create a test patient with guaranteed unique ubuntuHealthId (retry on rare collision)
    let baseUHId: string | null = null;
    let createdInitialPatient = false;
    let patientData: any = null;
    for (let attempt = 0; attempt < 5 && !createdInitialPatient; attempt++) {
      baseUHId = `UBH-${faker.string.alphanumeric(12).toUpperCase()}`;
      patientData = {
        idType: IdType.NationalId,
        idNumber: faker.string.numeric(13),
        ubuntuHealthId: baseUHId,
        firstname: 'John',
        lastname: 'Doe',
        dateOfBirth: new Date('1990-01-01'),
        gender: Gender.Male,
        maritalStatus: MaritalStatus.Married,
        primaryPhoneNumber: '+250788123456',
        emailAddress: 'admin@ubuntuhealth.org',
        nationality: 'Rwanda',
        province: 'Kigali',
        district: 'Gasabo',
        sector: 'Kinyinya',
        cell: 'Gacuriro',
        village: 'Kagugu',
        settlementArea: SettlementArea.Urban,
        accessToElectricity: ElectricityAccess.Yes,
        latitude: 1.23456789,
        longitude: 1.23456789,
        modeOfTransport: 'Bicycle',
        occupation: 'Teacher',
        income: '30000-50000',
        familySize: 4,
        nextOfKinNames: 'Jane Doe',
        nextOfKinRelation: 'Spouse',
        nextOfKinPhoneNumber: '+250788123457',
        hivStatus: HIVStatus.Negative,
        createdBy: testUser.id,
      };
      try {
        const testPatientTry = await prisma.patient.create({
          data: { ...patientData },
        });
        testPatientId = testPatientTry.id;
        createdInitialPatient = true;
      } catch (e: any) {
        if (e.code !== 'P2002') throw e; // rethrow non-unique errors
        if (attempt === 4) throw e; // after retries give up
      }
    }
    if (!createdInitialPatient)
      throw new Error('Failed to create initial test patient after retries');
    // testPatientId set inside loop

    const visitData = {
      patient_id: testPatientId,
      visit_type: VisitType.OPD,
      attending_user_id: testUser.id,
      notes: 'Test notes',
      visit_sequence_id: 1,
    };
    const testVisit = await prisma.patientVisit.create({
      data: {
        ...visitData,
      },
    });
    testVisitId = testVisit.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('create', () => {
    it('should create a patient with NationalId successfully', async () => {
      const createPatientDto = {
        idType: IdType.NationalId,
        idNumber: faker.string.numeric(13),
        ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
        gender: Gender.Male,
        nationality: 'Rwanda',
        province: faker.location.state(),
        district: faker.location.city(),
        sector: faker.location.street(),
        cell: faker.location.street(),
        village: faker.location.street(),
      };

      const result = await controller.create(createPatientDto, adminReq);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.idType).toBe(IdType.NationalId);
      expect(result.idNumber).toBe(createPatientDto.idNumber);
      expect(result.createdBy).toBe(testUser.id);

      // Verify the record exists in the database
      const savedPatient = await prisma.patient.findUnique({
        where: { id: result.id },
      });
      expect(savedPatient).not.toBeNull();
      expect(savedPatient?.idNumber).toBe(createPatientDto.idNumber);
    });

    it('should create a patient with Passport successfully', async () => {
      const createPatientDto = {
        idType: IdType.Passport,
        passportNumber: faker.string.alphanumeric(8).toUpperCase(),
        ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
        gender: Gender.Female,
        nationality: 'Uganda',
        livingAddress: faker.location.streetAddress(),
      };

      const result = await controller.create(createPatientDto, adminReq);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.idType).toBe(IdType.Passport);
      expect(result.passportNumber).toBe(createPatientDto.passportNumber);
      expect(result.createdBy).toBe(testUser.id);

      // Verify the record exists in the database
      const savedPatient = await prisma.patient.findUnique({
        where: { id: result.id },
      });
      expect(savedPatient).not.toBeNull();
      expect(savedPatient?.passportNumber).toBe(
        createPatientDto.passportNumber,
      );
    });

    it('should create a refugee patient successfully', async () => {
      const createPatientDto = {
        idType: IdType.RefugeeId,
        refugeeNumber: faker.string.alphanumeric(8).toUpperCase(),
        refugeeCamp: faker.location.city(),
        ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
        gender: Gender.Male,
        nationality: 'DRC',
        livingAddress: faker.location.streetAddress(),
      };

      const result = await controller.create(createPatientDto, adminReq);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.idType).toBe(IdType.RefugeeId);
      expect(result.refugeeNumber).toBe(createPatientDto.refugeeNumber);
      expect(result.refugeeCamp).toBe(createPatientDto.refugeeCamp);
      expect(result.createdBy).toBe(testUser.id);

      // Verify the record exists in the database
      const savedPatient = await prisma.patient.findUnique({
        where: { id: result.id },
      });
      expect(savedPatient).not.toBeNull();
      expect(savedPatient?.refugeeNumber).toBe(createPatientDto.refugeeNumber);
    });

    it('should create a patient with ApplicationNumber for under 16', async () => {
      const createPatientDto = {
        idType: IdType.ApplicationNumber,
        applicationNumber: faker.string.alphanumeric(8).toUpperCase(),
        ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        dateOfBirth: faker.date.birthdate({ min: 0, max: 15, mode: 'age' }),
        gender: Gender.Female,
        nationality: 'Rwanda',
        province: faker.location.state(),
        district: faker.location.city(),
        sector: faker.location.street(),
        cell: faker.location.street(),
        village: faker.location.street(),
      };

      const result = await controller.create(createPatientDto, adminReq);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.idType).toBe(IdType.ApplicationNumber);
      expect(result.applicationNumber).toBe(createPatientDto.applicationNumber);
      expect(result.createdBy).toBe(testUser.id);

      // Verify the record exists in the database
      const savedPatient = await prisma.patient.findUnique({
        where: { id: result.id },
      });
      expect(savedPatient).not.toBeNull();
      expect(savedPatient?.applicationNumber).toBe(
        createPatientDto.applicationNumber,
      );
    });

    it('should create a patient with NoDocument type', async () => {
      const createPatientDto = {
        idType: IdType.NoDocument,
        ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
        gender: Gender.Male,
        nationality: 'Rwanda',
        province: faker.location.state(),
        district: faker.location.city(),
        sector: faker.location.street(),
        cell: faker.location.street(),
        village: faker.location.street(),
      };

      const result = await controller.create(createPatientDto, adminReq);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.idType).toBe(IdType.NoDocument);
      expect(result.createdBy).toBe(testUser.id);

      // Verify the record exists in the database
      const savedPatient = await prisma.patient.findUnique({
        where: { id: result.id },
      });
      expect(savedPatient).not.toBeNull();
      expect(savedPatient?.idType).toBe(IdType.NoDocument);
    });

    describe('duplicate field handling', () => {
      it('should throw ConflictException when creating patient with duplicate Ubuntu Health ID', async () => {
        const ubuntuHealthId = `UB-${faker.string.alphanumeric(6).toUpperCase()}`;

        // Create first patient
        await controller.create(
          {
            idType: IdType.NationalId,
            idNumber: faker.string.numeric(13),
            ubuntuHealthId,
            firstname: faker.person.firstName(),
            lastname: faker.person.lastName(),
            dateOfBirth: faker.date.birthdate({
              min: 0,
              max: 100,
              mode: 'age',
            }),
            gender: Gender.Male,
            nationality: 'Rwanda',
          },
          adminReq,
        );

        // Try to create second patient with same Ubuntu Health ID
        await expect(
          controller.create(
            {
              idType: IdType.NationalId,
              idNumber: faker.string.numeric(13),
              ubuntuHealthId,
              firstname: faker.person.firstName(),
              lastname: faker.person.lastName(),
              dateOfBirth: faker.date.birthdate({
                min: 0,
                max: 100,
                mode: 'age',
              }),
              gender: Gender.Male,
              nationality: 'Rwanda',
            },
            adminReq,
          ),
        ).rejects.toThrow(
          'A patient with this Ubuntu Health ID already exists.',
        );
      });

      it('should throw ConflictException when creating patient with duplicate National ID number', async () => {
        const idNumber = faker.string.numeric(13);

        // Create first patient
        await controller.create(
          {
            idType: IdType.NationalId,
            idNumber,
            ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
            firstname: faker.person.firstName(),
            lastname: faker.person.lastName(),
            dateOfBirth: faker.date.birthdate({
              min: 0,
              max: 100,
              mode: 'age',
            }),
            gender: Gender.Male,
            nationality: 'Rwanda',
          },
          adminReq,
        );

        // Try to create second patient with same National ID
        await expect(
          controller.create(
            {
              idType: IdType.NationalId,
              idNumber,
              ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
              firstname: faker.person.firstName(),
              lastname: faker.person.lastName(),
              dateOfBirth: faker.date.birthdate({
                min: 0,
                max: 100,
                mode: 'age',
              }),
              gender: Gender.Male,
              nationality: 'Rwanda',
            },
            adminReq,
          ),
        ).rejects.toThrow('A patient with this ID number already exists.');
      });

      it('should throw ConflictException when creating patient with duplicate Passport number', async () => {
        const passportNumber = faker.string.alphanumeric(8).toUpperCase();

        // Create first patient
        await controller.create(
          {
            idType: IdType.Passport,
            passportNumber,
            ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
            firstname: faker.person.firstName(),
            lastname: faker.person.lastName(),
            dateOfBirth: faker.date.birthdate({
              min: 0,
              max: 100,
              mode: 'age',
            }),
            gender: Gender.Male,
            nationality: 'Rwanda',
          },
          adminReq,
        );

        // Try to create second patient with same Passport number
        await expect(
          controller.create(
            {
              idType: IdType.Passport,
              passportNumber,
              ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
              firstname: faker.person.firstName(),
              lastname: faker.person.lastName(),
              dateOfBirth: faker.date.birthdate({
                min: 0,
                max: 100,
                mode: 'age',
              }),
              gender: Gender.Male,
              nationality: 'Rwanda',
            },
            adminReq,
          ),
        ).rejects.toThrow(
          'A patient with this passport number already exists.',
        );
      });

      it('should throw ConflictException when creating patient with duplicate Refugee number', async () => {
        const refugeeNumber = faker.string.alphanumeric(8).toUpperCase();

        // Create first patient
        await controller.create(
          {
            idType: IdType.RefugeeId,
            refugeeNumber,
            refugeeCamp: faker.location.city(),
            ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
            firstname: faker.person.firstName(),
            lastname: faker.person.lastName(),
            dateOfBirth: faker.date.birthdate({
              min: 0,
              max: 100,
              mode: 'age',
            }),
            gender: Gender.Male,
            nationality: 'DRC',
          },
          adminReq,
        );

        // Try to create second patient with same Refugee number
        await expect(
          controller.create(
            {
              idType: IdType.RefugeeId,
              refugeeNumber,
              refugeeCamp: faker.location.city(),
              ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
              firstname: faker.person.firstName(),
              lastname: faker.person.lastName(),
              dateOfBirth: faker.date.birthdate({
                min: 0,
                max: 100,
                mode: 'age',
              }),
              gender: Gender.Male,
              nationality: 'DRC',
            },
            adminReq,
          ),
        ).rejects.toThrow('A patient with this refugee number already exists.');
      });

      it('should throw original error for non-unique constraint violations', async () => {
        // Try to create a patient with an invalid gender value
        // This should trigger a Prisma validation error that's not P2002
        await expect(
          controller.create(
            {
              idType: IdType.NationalId,
              idNumber: faker.string.numeric(13),
              ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
              firstname: faker.person.firstName(),
              lastname: faker.person.lastName(),
              dateOfBirth: faker.date.birthdate({
                min: 0,
                max: 100,
                mode: 'age',
              }),
              gender: 'InvalidGender' as any, // This will cause a Prisma validation error
              nationality: 'Rwanda',
            },
            adminReq,
          ),
        ).rejects.toThrow(); // The original Prisma error should be thrown
      });
    });
  });

  describe('update', () => {
    let createdPatient: any;

    beforeEach(async () => {
      // Create a patient to update
      const createPatientDto = {
        idType: IdType.NationalId,
        idNumber: faker.string.numeric(13),
        ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
        gender: Gender.Male,
        nationality: 'Rwanda',
        province: faker.location.state(),
        district: faker.location.city(),
        sector: faker.location.street(),
        cell: faker.location.street(),
        village: faker.location.street(),
      };

      createdPatient = await controller.create(createPatientDto, adminReq);
    });

    it('should update patient basic information', async () => {
      const updatePatientDto = {
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        primaryPhoneNumber: faker.phone.number(),
        emailAddress: faker.internet.email(),
      };

      const result = await controller.update(
        createdPatient.id,
        updatePatientDto,
        { user: { role: 'Admin', facility_id: null, sub: testUser.id } },
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(createdPatient.id);
      expect(result.firstname).toBe(updatePatientDto.firstname);
      expect(result.lastname).toBe(updatePatientDto.lastname);
      expect(result.primaryPhoneNumber).toBe(
        updatePatientDto.primaryPhoneNumber,
      );
      expect(result.emailAddress).toBe(updatePatientDto.emailAddress);

      // Verify the record was updated in the database
      const updatedPatient = await prisma.patient.findUnique({
        where: { id: createdPatient.id },
      });
      expect(updatedPatient).not.toBeNull();
      expect(updatedPatient?.firstname).toBe(updatePatientDto.firstname);
      expect(updatedPatient?.lastname).toBe(updatePatientDto.lastname);
    });

    it('should update patient address information', async () => {
      const updatePatientDto = {
        province: faker.location.state(),
        district: faker.location.city(),
        sector: faker.location.street(),
        cell: faker.location.street(),
        village: faker.location.street(),
        livingAddress: faker.location.streetAddress(),
        settlementArea: SettlementArea.Urban,
        accessToElectricity: ElectricityAccess.Yes,
      };

      const result = await controller.update(
        createdPatient.id,
        updatePatientDto,
        { user: { role: 'Admin', facility_id: null, sub: testUser.id } },
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(createdPatient.id);
      expect(result.province).toBe(updatePatientDto.province);
      expect(result.district).toBe(updatePatientDto.district);
      expect(result.sector).toBe(updatePatientDto.sector);
      expect(result.cell).toBe(updatePatientDto.cell);
      expect(result.village).toBe(updatePatientDto.village);
      expect(result.livingAddress).toBe(updatePatientDto.livingAddress);
      expect(result.settlementArea).toBe(updatePatientDto.settlementArea);
      expect(result.accessToElectricity).toBe(
        updatePatientDto.accessToElectricity,
      );

      // Verify the record was updated in the database
      const updatedPatient = await prisma.patient.findUnique({
        where: { id: createdPatient.id },
      });
      expect(updatedPatient).not.toBeNull();
      expect(updatedPatient?.province).toBe(updatePatientDto.province);
      expect(updatedPatient?.district).toBe(updatePatientDto.district);
    });

    it('should update patient next of kin information', async () => {
      const updatePatientDto = {
        nextOfKinNames: faker.person.fullName(),
        nextOfKinRelation: 'Spouse',
        nextOfKinPhoneNumber: faker.phone.number(),
      };

      const result = await controller.update(
        createdPatient.id,
        updatePatientDto,
        { user: { role: 'Admin', facility_id: null, sub: testUser.id } },
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(createdPatient.id);
      expect(result.nextOfKinNames).toBe(updatePatientDto.nextOfKinNames);
      expect(result.nextOfKinRelation).toBe(updatePatientDto.nextOfKinRelation);
      expect(result.nextOfKinPhoneNumber).toBe(
        updatePatientDto.nextOfKinPhoneNumber,
      );

      // Verify the record was updated in the database
      const updatedPatient = await prisma.patient.findUnique({
        where: { id: createdPatient.id },
      });
      expect(updatedPatient).not.toBeNull();
      expect(updatedPatient?.nextOfKinNames).toBe(
        updatePatientDto.nextOfKinNames,
      );
      expect(updatedPatient?.nextOfKinRelation).toBe(
        updatePatientDto.nextOfKinRelation,
      );
    });

    it('should update patient ID information', async () => {
      const updatePatientDto = {
        idType: IdType.Passport,
        passportNumber: faker.string.alphanumeric(8).toUpperCase(),
        idNumber: undefined,
      };

      const result = await controller.update(
        createdPatient.id,
        updatePatientDto,
        { user: { role: 'Admin', facility_id: null, sub: testUser.id } },
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(createdPatient.id);
      expect(result.idType).toBe(IdType.Passport);
      expect(result.passportNumber).toBe(updatePatientDto.passportNumber);
      expect(result.idNumber).toBeNull();

      // Verify the record was updated in the database
      const updatedPatient = await prisma.patient.findUnique({
        where: { id: createdPatient.id },
      });
      expect(updatedPatient).not.toBeNull();
      expect(updatedPatient?.idType).toBe(IdType.Passport);
      expect(updatedPatient?.passportNumber).toBe(
        updatePatientDto.passportNumber,
      );
      expect(updatedPatient?.idNumber).toBeNull();
    });

    it('should return 404 when updating non-existent patient', async () => {
      const updatePatientDto = {
        firstname: faker.person.firstName(),
      };

      await expect(
        controller.update(faker.string.uuid(), updatePatientDto, {
          user: { role: 'Admin', facility_id: null, sub: testUser.id },
        }),
      ).rejects.toThrow('Patient not found');
    });
  });

  describe('delete and restore', () => {
    let createdPatient: any;

    beforeEach(async () => {
      // Create a patient to delete/restore
      const createPatientDto = {
        idType: IdType.NationalId,
        idNumber: faker.string.numeric(13),
        ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
        gender: Gender.Male,
        nationality: 'Rwanda',
        province: faker.location.state(),
        district: faker.location.city(),
        sector: faker.location.street(),
        cell: faker.location.street(),
        village: faker.location.street(),
      };

      createdPatient = await controller.create(createPatientDto, adminReq);
    });

    it('should soft delete a patient', async () => {
      const reqCtx = {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      };
      const result = await controller.remove(createdPatient.id, reqCtx);

      expect(result).toBeDefined();
      expect(result.id).toBe(createdPatient.id);
      expect(result.deleted_at).not.toBeNull();

      // Verify the record is soft deleted in the database
      const deletedPatient = await prisma.patient.findUnique({
        where: { id: createdPatient.id },
      });
      expect(deletedPatient).not.toBeNull();
      expect(deletedPatient?.deleted_at).not.toBeNull();

      // Verify the patient is not found by findOne
      await expect(
        controller.findOne(createdPatient.id, reqCtx),
      ).rejects.toThrow('Patient not found');
    });

    it('should restore a deleted patient', async () => {
      // First delete the patient
      await controller.remove(createdPatient.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });

      // Then restore it
      const result = await controller.restore(createdPatient.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });

      expect(result).toBeDefined();
      expect(result.id).toBe(createdPatient.id);
      expect(result.deleted_at).toBeNull();

      // Verify the record is restored in the database
      const restoredPatient = await prisma.patient.findUnique({
        where: { id: createdPatient.id },
      });
      expect(restoredPatient).not.toBeNull();
      expect(restoredPatient?.deleted_at).toBeNull();

      // Verify the patient can be found by findOne
      const foundPatient = await controller.findOne(createdPatient.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });
      expect(foundPatient).toBeDefined();
      expect(foundPatient.id).toBe(createdPatient.id);
    });

    it('should return 404 when deleting non-existent patient', async () => {
      await expect(
        controller.remove(faker.string.uuid(), {
          user: { role: 'Admin', facility_id: null, sub: testUser.id },
        }),
      ).rejects.toThrow('Patient not found');
    });

    it('should return 404 when restoring non-existent patient', async () => {
      await expect(
        controller.restore(faker.string.uuid(), {
          user: { role: 'Admin', facility_id: null, sub: testUser.id },
        }),
      ).rejects.toThrow('Patient not found, not deleted, or access denied');
    });

    it('should return 404 when restoring non-deleted patient', async () => {
      await expect(
        controller.restore(createdPatient.id, {
          user: { role: 'Admin', facility_id: null, sub: testUser.id },
        }),
      ).rejects.toThrow('Patient not found, not deleted, or access denied');
    });
  });

  describe('findOne', () => {
    let createdPatient: any;

    beforeEach(async () => {
      // Create a patient to find
      const createPatientDto = {
        idType: IdType.NationalId,
        idNumber: faker.string.numeric(13),
        ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
        gender: Gender.Male,
        nationality: 'Rwanda',
        province: faker.location.state(),
        district: faker.location.city(),
        sector: faker.location.street(),
        cell: faker.location.street(),
        village: faker.location.street(),
      };

      createdPatient = await controller.create(createPatientDto, adminReq);
    });

    it('should find a patient by id', async () => {
      const reqCtx = {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      };
      const result = await controller.findOne(createdPatient.id, reqCtx);

      expect(result).toBeDefined();
      expect(result.id).toBe(createdPatient.id);
      expect(result.firstname).toBe(createdPatient.firstname);
      expect(result.lastname).toBe(createdPatient.lastname);
      expect(result.idType).toBe(createdPatient.idType);
      expect(result.idNumber).toBe(createdPatient.idNumber);
      expect(result.createdBy).toBe(testUser.id);
      expect(result.deleted_at).toBeNull();
    });

    it('should return 404 when patient is not found', async () => {
      await expect(
        controller.findOne(faker.string.uuid(), {
          user: { role: 'Admin', facility_id: null, sub: testUser.id },
        }),
      ).rejects.toThrow('Patient not found');
    });

    it('should return 404 when patient is soft deleted', async () => {
      // First delete the patient
      await controller.remove(createdPatient.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });

      // Then try to find it
      await expect(
        controller.findOne(createdPatient.id, {
          user: { role: 'Admin', facility_id: null, sub: testUser.id },
        }),
      ).rejects.toThrow('Patient not found');
    });

    it('should find a restored patient', async () => {
      // First delete the patient
      await controller.remove(createdPatient.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });

      // Then restore it
      await controller.restore(createdPatient.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });

      // Then find it
      const result = await controller.findOne(createdPatient.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });

      expect(result).toBeDefined();
      expect(result.id).toBe(createdPatient.id);
      expect(result.firstname).toBe(createdPatient.firstname);
      expect(result.lastname).toBe(createdPatient.lastname);
      expect(result.deleted_at).toBeNull();
    });
  });

  describe('findAll', () => {
    beforeEach(async () => {
      // Create multiple patients with different characteristics
      const patients = [
        {
          firstname: 'John',
          lastname: 'Doe',
          ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
          idType: IdType.NationalId,
          idNumber: faker.string.numeric(13),
          gender: Gender.Male,
          nationality: 'Kenya',
          dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
          primaryPhoneNumber: faker.phone.number(),
          emailAddress: faker.internet.email(),
          livingAddress: faker.location.streetAddress(),
        },
        {
          firstname: 'Jane',
          lastname: 'Doe',
          ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
          idType: IdType.Passport,
          passportNumber: faker.string.alphanumeric(8).toUpperCase(),
          gender: Gender.Female,
          nationality: 'Uganda',
          dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
          primaryPhoneNumber: faker.phone.number(),
          emailAddress: faker.internet.email(),
          livingAddress: faker.location.streetAddress(),
        },
        {
          firstname: 'Jack',
          lastname: 'Doe',
          ubuntuHealthId: `UB-${faker.string.alphanumeric(6).toUpperCase()}`,
          idType: IdType.RefugeeId,
          refugeeNumber: faker.string.alphanumeric(8).toUpperCase(),
          gender: Gender.Male,
          nationality: 'DRC',
          dateOfBirth: faker.date.birthdate({ min: 0, max: 100, mode: 'age' }),
          primaryPhoneNumber: faker.phone.number(),
          emailAddress: faker.internet.email(),
          livingAddress: faker.location.streetAddress(),
        },
      ];

      for (const patient of patients) {
        await controller.create(patient, adminReq);
      }
    });

    it('should return paginated results with default values', async () => {
      const result = await controller.findAll({}, createMockRequest());

      expect(result.data).toBeDefined();
      expect(result.meta).toBeDefined();
      expect(result.meta.total).toBeGreaterThanOrEqual(3);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(
        Math.ceil(result.meta.total / result.meta.limit),
      );
      expect(result.data.length).toBeGreaterThanOrEqual(3);
    });

    it('should filter by search term across multiple fields', async () => {
      // Search by firstname
      const result1 = await controller.findAll(
        { search: 'John' },
        createMockRequest(),
      );
      expect(result1.data[0].firstname).toBe('John');

      // Search by lastname
      const result2 = await controller.findAll(
        { search: 'Doe' },
        createMockRequest(),
      );
      expect(result2.data.length).toBeGreaterThanOrEqual(3);

      // Search by ubuntuHealthId
      const result3 = await controller.findAll(
        { search: 'UB-' },
        createMockRequest(),
      );
      expect(result3.data.length).toBeGreaterThanOrEqual(3);

      // Search by idNumber if it exists
      const patient = result1.data[0];
      if (patient.idNumber) {
        const result4 = await controller.findAll(
          { search: patient.idNumber },
          createMockRequest(),
        );
        expect(result4.data[0].idNumber).toBe(patient.idNumber);
      }
    });

    it('should perform case-insensitive search', async () => {
      // Search with lowercase
      const result1 = await controller.findAll(
        { search: 'john' },
        createMockRequest(),
      );
      expect(result1.data[0].firstname).toBe('John');

      // Search with uppercase
      const result2 = await controller.findAll(
        { search: 'JOHN' },
        createMockRequest(),
      );
      expect(result2.data[0].firstname).toBe('John');

      // Search with mixed case
      const result3 = await controller.findAll(
        { search: 'JoHn' },
        createMockRequest(),
      );
      expect(result3.data[0].firstname).toBe('John');
    });

    it('should filter by specific fields with case-insensitive mode', async () => {
      // Filter by firstname
      const result1 = await controller.findAll(
        { firstname: 'jane' },
        createMockRequest(),
      );
      expect(result1.data[0].firstname).toBe('Jane');

      // Filter by lastname
      const result2 = await controller.findAll(
        { lastname: 'doe' },
        createMockRequest(),
      );
      expect(result2.data.length).toBeGreaterThanOrEqual(3);

      // Filter by ubuntuHealthId
      const result3 = await controller.findAll(
        { ubuntuHealthId: 'UB-' },
        createMockRequest(),
      );
      expect(result3.data.length).toBeGreaterThanOrEqual(3);

      // Filter by nationality
      const result4 = await controller.findAll(
        { nationality: 'kenya' },
        createMockRequest(),
      );
      expect(result4.data[0].nationality).toBe('Kenya');
    });

    it('should handle pagination correctly', async () => {
      const page = 1;
      const limit = 2;
      const result = await controller.findAll(
        {
          page,
          limit,
        },
        createMockRequest(),
      );

      expect(result.data.length).toBe(2);
      expect(result.meta.total).toBeGreaterThanOrEqual(3);
      expect(result.meta.page).toBe(page);
      expect(result.meta.limit).toBe(limit);
      expect(result.meta.totalPages).toBe(Math.ceil(result.meta.total / limit));
    });

    it('should return empty results when no matches found', async () => {
      const result = await controller.findAll(
        {
          search: 'NonExistentPatient',
        },
        createMockRequest(),
      );

      expect(result.data.length).toBe(0);
      expect(result.meta.total).toBe(0);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(0);
    });

    it('should exclude soft deleted patients', async () => {
      // Get all patients
      const allPatients = await controller.findAll({}, createMockRequest());
      const patientToDelete = allPatients.data[0];

      // Delete a patient
      await controller.remove(patientToDelete.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });

      // Get patients again
      const result = await controller.findAll({}, createMockRequest());

      expect(result.data.length).toBeGreaterThanOrEqual(2);
      expect(result.meta.total).toBeGreaterThanOrEqual(2);
      expect(
        result.data.find((p) => p.id === patientToDelete.id),
      ).toBeUndefined();
    });

    it('should include restored patients', async () => {
      // Get all patients
      const allPatients = await controller.findAll({}, createMockRequest());
      const patientToDelete = allPatients.data[0];

      // Delete and restore a patient
      await controller.remove(patientToDelete.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });
      await controller.restore(patientToDelete.id, {
        user: { role: 'Admin', facility_id: null, sub: testUser.id },
      });

      // Get patients again
      const result = await controller.findAll({}, createMockRequest());

      expect(result.data.length).toBeGreaterThanOrEqual(3);
      expect(result.meta.total).toBeGreaterThanOrEqual(3);
      expect(
        result.data.find((p) => p.id === patientToDelete.id),
      ).toBeDefined();
    });

    it('should filter by ID type and number fields', async () => {
      // Get all patients first to have their IDs
      const allPatients = await controller.findAll({}, createMockRequest());

      // Find a patient with NationalId
      const nationalIdPatient = allPatients.data.find(
        (p) => p.idType === IdType.NationalId,
      );
      if (nationalIdPatient?.idNumber) {
        const result1 = await controller.findAll(
          {
            idType: IdType.NationalId,
            idNumber: nationalIdPatient.idNumber,
          },
          createMockRequest(),
        );
        expect(result1.data[0].idType).toBe(IdType.NationalId);
        expect(result1.data[0].idNumber).toBe(nationalIdPatient.idNumber);
      }

      // Find a patient with Passport
      const passportPatient = allPatients.data.find(
        (p) => p.idType === IdType.Passport,
      );
      if (passportPatient?.passportNumber) {
        const result2 = await controller.findAll(
          {
            idType: IdType.Passport,
            passportNumber: passportPatient.passportNumber,
          },
          createMockRequest(),
        );
        expect(result2.data[0].idType).toBe(IdType.Passport);
        expect(result2.data[0].passportNumber).toBe(
          passportPatient.passportNumber,
        );
      }

      // Find a patient with RefugeeId
      const refugeePatient = allPatients.data.find(
        (p) => p.idType === IdType.RefugeeId,
      );
      if (refugeePatient?.refugeeNumber) {
        const result3 = await controller.findAll(
          {
            idType: IdType.RefugeeId,
            refugeeNumber: refugeePatient.refugeeNumber,
          },
          createMockRequest(),
        );
        expect(result3.data[0].idType).toBe(IdType.RefugeeId);
        expect(result3.data[0].refugeeNumber).toBe(
          refugeePatient.refugeeNumber,
        );
      }
    });

    it('should filter by gender', async () => {
      // Filter by male gender
      const maleResult = await controller.findAll(
        { gender: Gender.Male },
        createMockRequest(),
      );
      expect(maleResult.data.every((p) => p.gender === Gender.Male)).toBe(true);

      // Filter by female gender
      const femaleResult = await controller.findAll(
        { gender: Gender.Female },
        createMockRequest(),
      );
      expect(femaleResult.data.every((p) => p.gender === Gender.Female)).toBe(
        true,
      );
    });

    it('should handle case-insensitive ID number searches', async () => {
      // Get all patients first to have their IDs
      const allPatients = await controller.findAll({}, createMockRequest());

      // Find a patient with NationalId
      const nationalIdPatient = allPatients.data.find(
        (p) => p.idType === IdType.NationalId,
      );
      if (nationalIdPatient?.idNumber) {
        // Test with lowercase
        const result1 = await controller.findAll(
          {
            idNumber: nationalIdPatient.idNumber.toLowerCase(),
          },
          createMockRequest(),
        );
        expect(result1.data[0].idNumber).toBe(nationalIdPatient.idNumber);

        // Test with uppercase
        const result2 = await controller.findAll(
          {
            idNumber: nationalIdPatient.idNumber.toUpperCase(),
          },
          createMockRequest(),
        );
        expect(result2.data[0].idNumber).toBe(nationalIdPatient.idNumber);
      }

      // Find a patient with Passport
      const passportPatient = allPatients.data.find(
        (p) => p.idType === IdType.Passport,
      );
      if (passportPatient?.passportNumber) {
        // Test with lowercase
        const result3 = await controller.findAll(
          {
            passportNumber: passportPatient.passportNumber.toLowerCase(),
          },
          createMockRequest(),
        );
        expect(result3.data[0].passportNumber).toBe(
          passportPatient.passportNumber,
        );

        // Test with uppercase
        const result4 = await controller.findAll(
          {
            passportNumber: passportPatient.passportNumber.toUpperCase(),
          },
          createMockRequest(),
        );
        expect(result4.data[0].passportNumber).toBe(
          passportPatient.passportNumber,
        );
      }

      // Find a patient with RefugeeId
      const refugeePatient = allPatients.data.find(
        (p) => p.idType === IdType.RefugeeId,
      );
      if (refugeePatient?.refugeeNumber) {
        // Test with lowercase
        const result5 = await controller.findAll(
          {
            refugeeNumber: refugeePatient.refugeeNumber.toLowerCase(),
          },
          createMockRequest(),
        );
        expect(result5.data[0].refugeeNumber).toBe(
          refugeePatient.refugeeNumber,
        );

        // Test with uppercase
        const result6 = await controller.findAll(
          {
            refugeeNumber: refugeePatient.refugeeNumber.toUpperCase(),
          },
          createMockRequest(),
        );
        expect(result6.data[0].refugeeNumber).toBe(
          refugeePatient.refugeeNumber,
        );
      }
    });
  });

  describe('createVisit', () => {
    const createVisitDto: CreateVisitDto = {
      visit_type: VisitType.OPD,
      next_follow_up_date: new Date('2025-01-01'),
      notes: 'Test visit',
      visit_sequence_id: 1,
    };

    it('should create a new visit', async () => {
      const result = await controller.createVisit(
        testPatientId,
        createVisitDto,
        {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        },
      );

      expect(result).toBeDefined();
      expect(result.visit_type).toBe(VisitType.OPD);
      expect(result.notes).toBe('Test visit');
      expect(result.visit_sequence_id).toBe(1);

      // Verify the visit exists in the database
      const savedVisit = await prisma.patientVisit.findUnique({
        where: { id: result.id },
      });
      expect(savedVisit).not.toBeNull();
      expect(savedVisit?.visit_type).toBe(VisitType.OPD);
    });

    it('should create a visit without next_follow_up_date', async () => {
      const visitWithoutFollowUp: CreateVisitDto = {
        visit_type: VisitType.OPD,
        notes: 'Test visit without follow up',
        visit_sequence_id: 2,
      };

      const result = await controller.createVisit(
        testPatientId,
        visitWithoutFollowUp,
        {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        },
      );

      expect(result).toBeDefined();
      expect(result.visit_type).toBe(VisitType.OPD);
      expect(result.notes).toBe('Test visit without follow up');
      expect(result.visit_sequence_id).toBe(2);
      expect(result.next_follow_up_date).toBeNull();

      // Verify the visit exists in the database
      const savedVisit = await prisma.patientVisit.findUnique({
        where: { id: result.id },
      });
      expect(savedVisit).not.toBeNull();
      expect(savedVisit?.visit_type).toBe(VisitType.OPD);
      expect(savedVisit?.next_follow_up_date).toBeNull();
    });
  });

  describe('findAllVisits', () => {
    it('should return all visits for a patient', async () => {
      const result = await controller.findAllVisits(testPatientId, {
        user: { sub: testUser.id, role: 'Admin', facility_id: null },
      });

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('findOneVisit', () => {
    it('should return a single visit', async () => {
      const result = await controller.findOneVisit(testVisitId, {
        user: { sub: testUser.id, role: 'Admin', facility_id: null },
      });

      expect(result).toBeDefined();
      expect(result.id).toBe(testVisitId);
    });

    it('should throw NotFoundException when visit is not found', async () => {
      await expect(
        controller.findOneVisit('non-existent', {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        }),
      ).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateVisit', () => {
    const updateVisitDto: UpdateVisitDto = {
      notes: 'Updated notes',
      next_follow_up_date: new Date('2025-02-01'),
    };

    it('should update a visit', async () => {
      const result = await controller.updateVisit(
        testVisitId,
        updateVisitDto,
        { user: { sub: testUser.id, role: 'Admin', facility_id: null } },
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(testVisitId);
      expect(result.notes).toBe('Updated notes');
      expect(result.next_follow_up_date).toBeDefined();
    });

    it('should throw NotFoundException when visit is not found', async () => {
      await expect(
        controller.updateVisit('non-existent', updateVisitDto, {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('removeVisit', () => {
    it('should soft delete a visit', async () => {
      const result = await controller.removeVisit(testVisitId, {
        user: { sub: testUser.id, role: 'Admin', facility_id: null },
      });

      expect(result).toBeDefined();
      expect(result.deleted_at).toBeDefined();

      // Verify the soft delete in the database
      const deletedVisit = await prisma.patientVisit.findUnique({
        where: { id: testVisitId },
      });
      expect(deletedVisit).not.toBeNull();
      expect(deletedVisit?.deleted_at).toBeDefined();

      // Verify the visit is not returned in normal queries
      const visits = await controller.findAllVisits(testPatientId, {
        user: { sub: testUser.id, role: 'Admin', facility_id: null },
      });
      expect(visits.find((v) => v.id === testVisitId)).toBeUndefined();
    });

    it('should throw NotFoundException when visit is not found', async () => {
      await expect(
        controller.removeVisit('non-existent', {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('restoreVisit', () => {
    it('should restore a deleted visit', async () => {
      const result = await controller.restoreVisit(testVisitId, {
        user: { sub: testUser.id, role: 'Admin', facility_id: null },
      });

      expect(result).toBeDefined();
      expect(result.deleted_at).toBeNull();

      // Verify the restoration in the database
      const restoredVisit = await prisma.patientVisit.findUnique({
        where: { id: testVisitId },
      });
      expect(restoredVisit).not.toBeNull();
      expect(restoredVisit?.deleted_at).toBeNull();

      // Verify the visit is returned in normal queries
      const visits = await controller.findAllVisits(testPatientId, {
        user: { sub: testUser.id, role: 'Admin', facility_id: null },
      });
      expect(visits.find((v) => v.id === testVisitId)).toBeDefined();
    });

    it('should throw NotFoundException when visit is not found or not deleted', async () => {
      await expect(
        controller.restoreVisit('non-existent', {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('createEnrollment', () => {
    let testFacility: any;

    beforeEach(async () => {
      // Create a test facility
      testFacility = await prisma.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: 'Hospital',
          province: faker.location.state(),
        },
      });
    });

    it('should create a new enrollment and visit for a patient', async () => {
      const createPatientEnrollmentDto = {
        enrollmentInfo: {
          enrollmentType: EnrollmentType.New,
          transferIn: true,
          isSelfReferred: false,
          notReferred: false,
          facilityId: testFacility.id,
          registrationYear: '2024',
          primaryDiagnosis: 'Test Diagnosis',
          diagnosisDate: new Date('2024-01-01'),
          diagnosisStage: 'Stage 1',
          secondaryDiagnoses: [
            'Secondary Diagnosis 1',
            'Secondary Diagnosis 2',
          ],
          ecogScale: 1,
        },
        visitInfo: {
          visit_type: VisitType.OPD,
          next_follow_up_date: new Date('2024-02-01'),
          notes: 'Test enrollment visit',
          visit_sequence_id: 1,
        },
      };

      const result = await controller.createEnrollment(
        testPatientId,
        createPatientEnrollmentDto,
        {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        },
      );

      expect(result).toBeDefined();
      expect(result.enrollmentInfo).toBeDefined();
      expect(result.visitInfo).toBeDefined();

      // Verify enrollment data
      expect(result.enrollmentInfo.enrollmentType).toBe(EnrollmentType.New);
      expect(result.enrollmentInfo.transferIn).toBe(true);
      expect(result.enrollmentInfo.facilityId).toBe(testFacility.id);
      expect(result.enrollmentInfo.registrationYear).toBe('2024');
      expect(result.enrollmentInfo.primaryDiagnosis).toBe('Test Diagnosis');
      expect(result.enrollmentInfo.diagnosisStage).toBe('Stage 1');
      expect(result.enrollmentInfo.secondaryDiagnoses).toEqual([
        'Secondary Diagnosis 1',
        'Secondary Diagnosis 2',
      ]);
      expect(result.enrollmentInfo.ecogScale).toBe(1);

      // Verify visit data
      expect(result.visitInfo.visit_type).toBe(VisitType.OPD);
      expect(result.visitInfo.notes).toBe('Test enrollment visit');
      expect(result.visitInfo.visit_sequence_id).toBe(1);

      // Verify records exist in the database
      const savedEnrollment = await prisma.patientEnrollment.findUnique({
        where: { patientId: testPatientId },
      });
      expect(savedEnrollment).not.toBeNull();
      expect(savedEnrollment?.enrollmentType).toBe(EnrollmentType.New);

      const savedVisit = await prisma.patientVisit.findFirst({
        where: { patient_id: testPatientId },
      });
      expect(savedVisit).not.toBeNull();
      expect(savedVisit?.visit_type).toBe(VisitType.OPD);
    });

    it('should update existing enrollment if patient is already enrolled', async () => {
      // First create an enrollment
      const initialEnrollmentDto = {
        enrollmentInfo: {
          enrollmentType: EnrollmentType.New,
          transferIn: true,
          isSelfReferred: false,
          notReferred: false,
          facilityId: testFacility.id,
          registrationYear: '2024',
          primaryDiagnosis: 'Initial Diagnosis',
          diagnosisDate: new Date('2024-01-01'),
          diagnosisStage: 'Stage 1',
          secondaryDiagnoses: ['Initial Secondary Diagnosis'],
          ecogScale: 1,
        },
        visitInfo: {
          visit_type: VisitType.OPD,
          next_follow_up_date: new Date('2024-02-01'),
          notes: 'Initial enrollment visit',
          visit_sequence_id: 1,
        },
      };

      await controller.createEnrollment(testPatientId, initialEnrollmentDto, {
        user: { sub: testUser.id, role: 'Admin', facility_id: null },
      });

      // Then update the enrollment
      const updateEnrollmentDto = {
        enrollmentInfo: {
          enrollmentType: EnrollmentType.Returning,
          transferIn: false,
          isSelfReferred: true,
          notReferred: false,
          facilityId: testFacility.id,
          registrationYear: '2024',
          primaryDiagnosis: 'Updated Diagnosis',
          diagnosisDate: new Date('2024-02-01'),
          diagnosisStage: 'Stage 2',
          secondaryDiagnoses: ['Updated Secondary Diagnosis'],
          ecogScale: 2,
        },
        visitInfo: {
          visit_type: VisitType.OPD,
          next_follow_up_date: new Date('2024-03-01'),
          notes: 'Updated enrollment visit',
          visit_sequence_id: 2,
        },
      };

      const result = await controller.createEnrollment(
        testPatientId,
        updateEnrollmentDto,
        {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        },
      );

      expect(result).toBeDefined();
      expect(result.enrollmentInfo).toBeDefined();
      expect(result.visitInfo).toBeDefined();

      // Verify updated enrollment data
      expect(result.enrollmentInfo.enrollmentType).toBe(
        EnrollmentType.Returning,
      );
      expect(result.enrollmentInfo.transferIn).toBe(false);
      expect(result.enrollmentInfo.primaryDiagnosis).toBe('Updated Diagnosis');
      expect(result.enrollmentInfo.diagnosisStage).toBe('Stage 2');
      expect(result.enrollmentInfo.secondaryDiagnoses).toEqual([
        'Updated Secondary Diagnosis',
      ]);
      expect(result.enrollmentInfo.ecogScale).toBe(2);

      // Verify new visit data
      expect(result.visitInfo.visit_type).toBe(VisitType.OPD);
      expect(result.visitInfo.notes).toBe('Updated enrollment visit');
      expect(result.visitInfo.visit_sequence_id).toBe(2);

      // Verify records in database
      const savedEnrollment = await prisma.patientEnrollment.findUnique({
        where: { patientId: testPatientId },
      });
      expect(savedEnrollment).not.toBeNull();
      expect(savedEnrollment?.enrollmentType).toBe(EnrollmentType.Returning);

      const savedVisit = await prisma.patientVisit.findFirst({
        where: {
          patient_id: testPatientId,
          visit_sequence_id: 2,
        },
      });
      expect(savedVisit).not.toBeNull();
      expect(savedVisit?.visit_type).toBe(VisitType.OPD);
    });

    it('should throw NotFoundException when patient does not exist', async () => {
      const createPatientEnrollmentDto = {
        enrollmentInfo: {
          enrollmentType: EnrollmentType.New,
          transferIn: true,
          isSelfReferred: false,
          notReferred: false,
          facilityId: testFacility.id,
          registrationYear: '2024',
          primaryDiagnosis: 'Test Diagnosis',
          diagnosisDate: new Date('2024-01-01'),
          diagnosisStage: 'Stage 1',
          secondaryDiagnoses: ['Secondary Diagnosis'],
          ecogScale: 1,
        },
        visitInfo: {
          visit_type: VisitType.OPD,
          next_follow_up_date: new Date('2024-02-01'),
          notes: 'Test enrollment visit',
          visit_sequence_id: 1,
        },
      };

      await expect(
        controller.createEnrollment(
          faker.string.uuid(),
          createPatientEnrollmentDto,
          {
            user: { sub: testUser.id },
          },
        ),
      ).rejects.toThrow('Patient not found');
    });

    it('should throw NotFoundException when facility does not exist', async () => {
      const createPatientEnrollmentDto = {
        enrollmentInfo: {
          enrollmentType: EnrollmentType.New,
          transferIn: true,
          isSelfReferred: false,
          notReferred: false,
          facilityId: faker.string.uuid(),
          registrationYear: '2024',
          primaryDiagnosis: 'Test Diagnosis',
          diagnosisDate: new Date('2024-01-01'),
          diagnosisStage: 'Stage 1',
          secondaryDiagnoses: ['Secondary Diagnosis'],
          ecogScale: 1,
        },
        visitInfo: {
          visit_type: VisitType.OPD,
          next_follow_up_date: new Date('2024-02-01'),
          notes: 'Test enrollment visit',
          visit_sequence_id: 1,
        },
      };

      await expect(
        controller.createEnrollment(testPatientId, createPatientEnrollmentDto, {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        }),
      ).rejects.toThrow('Facility not found');
    });

    it('should allow setting notReferred when neither transferIn nor isSelfReferred (facility optional)', async () => {
      const dto = {
        enrollmentInfo: {
          enrollmentType: EnrollmentType.New,
          transferIn: false,
          isSelfReferred: false,
          notReferred: true,
          facilityId: undefined, // facility optional now
          registrationYear: '2024',
          primaryDiagnosis: 'No Referral Diagnosis',
          diagnosisDate: new Date('2024-01-01'),
          diagnosisStage: 'Stage 1',
          secondaryDiagnoses: ['Secondary Diagnosis'],
          ecogScale: 1,
        },
        visitInfo: {
          visit_type: VisitType.OPD,
          next_follow_up_date: new Date('2024-02-01'),
          notes: 'Test enrollment visit',
          visit_sequence_id: 1,
        },
      };

      const result = await controller.createEnrollment(testPatientId, dto, {
        user: { sub: testUser.id, role: 'Admin', facility_id: null },
      });

      expect(result.enrollmentInfo.transferIn).toBe(false);
      expect(result.enrollmentInfo.isSelfReferred).toBe(false);
      // facilityId should be null when not provided
      expect(result.enrollmentInfo.facilityId).toBeNull();
      // Result may not yet expose notReferred if serialization not updated; fetch from DB
      const saved = await prisma.patientEnrollment.findUnique({
        where: { patientId: testPatientId },
      });
      // @ts-ignore field added in new migration
      expect(saved?.notReferred).toBe(true);
    });

    it('should reject enrollment when more than one referral flag is true', async () => {
      const dto = {
        enrollmentInfo: {
          enrollmentType: EnrollmentType.New,
          transferIn: true,
          isSelfReferred: true, // invalid in combination with transferIn
          notReferred: false,
          facilityId: testFacility.id,
          registrationYear: '2024',
          primaryDiagnosis: 'Conflicting Flags Diagnosis',
          diagnosisDate: new Date('2024-01-01'),
          diagnosisStage: 'Stage 1',
          secondaryDiagnoses: ['Secondary Diagnosis'],
          ecogScale: 1,
        },
        visitInfo: {
          visit_type: VisitType.OPD,
          next_follow_up_date: new Date('2024-02-01'),
          notes: 'Test enrollment visit',
          visit_sequence_id: 1,
        },
      };

      await expect(
        controller.createEnrollment(testPatientId, dto, adminReq),
      ).rejects.toThrow(
        'Only one of transferIn, isSelfReferred, or notReferred can be true',
      );
    });
  });

  describe('createPalliativeCare', () => {
    it('should create a new palliative care plan for a patient', async () => {
      const createPalliativeCareDto = {
        active_treatments: [
          {
            intervention: 'Pain Management',
            start_date: '2024-01-01',
            goal: 'SymptomControl',
          },
        ],
        symptom_treatments: [
          {
            symptom_name: 'Pain',
            treatment_type: 'Drugs',
            drug: 'Paracetamol',
            dose: '500mg',
            non_pharmacological_intervention: '',
          },
        ],
        non_pharmacological_interventions: ['Physical Therapy', 'Counseling'],
        psychosocial_supports: ['Peer Support', 'Family Therapy'],
        end_of_life_care: {
          status: 'Active',
          eol_decision_date: '2024-01-01',
          preferred_place: 'Home',
          bereavement_plan: 'Yes',
          next_followup_date: '2024-02-01',
          death_details: {
            cause_of_death: '',
            other_cause_specify: '',
            place_of_death: '',
          },
        },
        traditional_medicine: {
          used: true,
          types: [
            { type: 'Herbs', name: 'African Ginger (Zingiber officinale)' },
          ],
        } as any,
      };

      const result = await controller.createPalliativeCare(
        testPatientId,
        createPalliativeCareDto,
        { user: { sub: testUser.id, role: 'Admin', facility_id: null } },
      );

      expect(result).toBeDefined();
      expect(result.patient_id).toBe(testPatientId);
      expect(result.active_treatments).toEqual(
        createPalliativeCareDto.active_treatments,
      );
      expect(result.symptom_treatments).toEqual(
        createPalliativeCareDto.symptom_treatments,
      );
      expect(result.non_pharmacological_interventions).toEqual(
        createPalliativeCareDto.non_pharmacological_interventions,
      );
      expect(result.psychosocial_supports).toEqual(
        createPalliativeCareDto.psychosocial_supports,
      );
      expect(result.end_of_life_care).toEqual(
        createPalliativeCareDto.end_of_life_care,
      );
      expect(result.traditional_medicine).toEqual(
        createPalliativeCareDto.traditional_medicine,
      );

      // Verify the record exists in the database
      const savedPalliativeCare = await prisma.patientPalliativeCare.findUnique(
        {
          where: { patient_id: testPatientId },
        },
      );
      expect(savedPalliativeCare).not.toBeNull();
      expect(savedPalliativeCare?.active_treatments).toEqual(
        createPalliativeCareDto.active_treatments,
      );
    });

    it('should update an existing palliative care plan', async () => {
      // First create a palliative care plan
      const initialPalliativeCareDto = {
        active_treatments: [
          {
            intervention: 'Initial Treatment',
            start_date: '2024-01-01',
            goal: 'SymptomControl',
          },
        ],
        symptom_treatments: [
          {
            symptom_name: 'Initial Symptom',
            treatment_type: 'Drugs',
            drug: 'Initial Drug',
            dose: '100mg',
            non_pharmacological_intervention: '',
          },
        ],
        non_pharmacological_interventions: ['Initial Therapy'],
        psychosocial_supports: ['Initial Support'],
        end_of_life_care: {
          status: 'Active',
          eol_decision_date: '2024-01-01',
          preferred_place: 'Home',
          bereavement_plan: 'Yes',
          next_followup_date: '2024-02-01',
          death_details: {
            cause_of_death: '',
            other_cause_specify: '',
            place_of_death: '',
          },
        },
        traditional_medicine: {
          used: false,
          types: [],
        },
      };

      await controller.createPalliativeCare(
        testPatientId,
        initialPalliativeCareDto,
        { user: { sub: testUser.id, role: 'Admin', facility_id: null } },
      );

      // Then update it
      const updatePalliativeCareDto = {
        active_treatments: [
          {
            intervention: 'Updated Treatment',
            start_date: '2024-02-01',
            goal: 'Palliation',
          },
        ],
        symptom_treatments: [
          {
            symptom_name: 'Updated Symptom',
            treatment_type: 'NonPharmacological',
            drug: '',
            dose: '',
            non_pharmacological_intervention: 'Updated Therapy',
          },
        ],
        non_pharmacological_interventions: ['Updated Therapy'],
        psychosocial_supports: ['Updated Support'],
        end_of_life_care: {
          status: 'Active',
          eol_decision_date: '2024-02-01',
          preferred_place: 'HealthFacility',
          bereavement_plan: 'Yes',
          next_followup_date: '2024-03-01',
          death_details: {
            cause_of_death: '',
            other_cause_specify: '',
            place_of_death: '',
          },
        },
        traditional_medicine: {
          used: true,
          types: [{ type: 'Herbs', name: 'Updated Medicine' }],
        } as any,
      };

      const result = await controller.createPalliativeCare(
        testPatientId,
        updatePalliativeCareDto,
        { user: { sub: testUser.id, role: 'Admin', facility_id: null } },
      );

      expect(result).toBeDefined();
      expect(result.patient_id).toBe(testPatientId);
      expect(result.active_treatments).toEqual(
        updatePalliativeCareDto.active_treatments,
      );
      expect(result.symptom_treatments).toEqual(
        updatePalliativeCareDto.symptom_treatments,
      );
      expect(result.non_pharmacological_interventions).toEqual(
        updatePalliativeCareDto.non_pharmacological_interventions,
      );
      expect(result.psychosocial_supports).toEqual(
        updatePalliativeCareDto.psychosocial_supports,
      );
      expect(result.end_of_life_care).toEqual(
        updatePalliativeCareDto.end_of_life_care,
      );
      expect(result.traditional_medicine).toEqual(
        updatePalliativeCareDto.traditional_medicine,
      );

      // Verify the record was updated in the database
      const updatedPalliativeCare =
        await prisma.patientPalliativeCare.findUnique({
          where: { patient_id: testPatientId },
        });
      expect(updatedPalliativeCare).not.toBeNull();
      expect(updatedPalliativeCare?.active_treatments).toEqual(
        updatePalliativeCareDto.active_treatments,
      );
    });

    it('should throw NotFoundException when patient does not exist', async () => {
      const createPalliativeCareDto = {
        active_treatments: [
          {
            intervention: 'Pain Management',
            start_date: '2024-01-01',
            goal: 'SymptomControl',
          },
        ],
        symptom_treatments: [
          {
            symptom_name: 'Pain',
            treatment_type: 'Drugs',
            drug: 'Paracetamol',
            dose: '500mg',
            non_pharmacological_intervention: '',
          },
        ],
        non_pharmacological_interventions: ['Physical Therapy'],
        psychosocial_supports: ['Peer Support'],
        end_of_life_care: {
          status: 'Active',
          eol_decision_date: '2024-01-01',
          preferred_place: 'Home',
          bereavement_plan: 'Yes',
          next_followup_date: '2024-02-01',
          death_details: {
            cause_of_death: '',
            other_cause_specify: '',
            place_of_death: '',
          },
        },
        traditional_medicine: {
          used: true,
          types: [{ type: 'Herbs', name: 'African Ginger' }],
        } as any,
      };

      await expect(
        controller.createPalliativeCare(
          faker.string.uuid(),
          createPalliativeCareDto,
          { user: { sub: testUser.id, role: 'Admin', facility_id: null } },
        ),
      ).rejects.toThrow('Patient not found');
    });
  });

  describe('createFollowUp', () => {
    it('should create a follow-up visit with all optional updates', async () => {
      const testFacility = await prisma.facility.create({
        data: {
          name: faker.company.name(),
          code: faker.string.alphanumeric(6).toUpperCase(),
          type: 'Hospital',
          province: faker.location.state(),
        },
      });

      const createFollowUpDto = {
        visit_details: {
          visit_type: VisitType.FollowUp,
          next_follow_up_date: new Date('2024-04-01'),
          notes: 'Regular checkup',
          visit_sequence_id: 1,
        },
        patient_info_update: {
          primaryPhoneNumber: faker.phone.number(),
          emailAddress: faker.internet.email(),
        },
        enrollment_info_update: {
          enrollmentInfo: {
            enrollmentType: EnrollmentType.New,
            transferIn: true,
            facilityId: testFacility.id,
            registrationYear: '2024',
            primaryDiagnosis: 'Test Diagnosis',
            diagnosisDate: new Date('2024-01-01'),
            diagnosisStage: 'Stage 1',
            secondaryDiagnoses: ['Secondary Diagnosis'],
            ecogScale: 1,
          },
          visitInfo: {
            visit_type: VisitType.FollowUp,
            next_follow_up_date: new Date('2024-04-01'),
            notes: 'Test enrollment visit',
            visit_sequence_id: 1,
          },
        },
        palliative_care_info_update: {
          active_treatments: [
            {
              intervention: 'Pain Management',
              start_date: '2024-01-01',
              goal: 'SymptomControl',
            },
          ],
          symptom_treatments: [
            {
              symptom_name: 'Pain',
              treatment_type: 'Drugs',
              drug: 'Paracetamol',
              dose: '500mg',
              non_pharmacological_intervention: '',
            },
          ],
          non_pharmacological_interventions: ['Physical Therapy'],
          psychosocial_supports: ['Peer Support'],
          end_of_life_care: {
            status: 'Active',
            eol_decision_date: '2024-01-01',
            preferred_place: 'Home',
            bereavement_plan: 'Yes',
            next_followup_date: '2024-02-01',
            death_details: {
              cause_of_death: '',
              other_cause_specify: '',
              place_of_death: '',
            },
          },
          traditional_medicine: {
            used: true,
            types: [{ type: 'Herbs', name: 'African Ginger' }],
          } as any,
        },
      };

      const result = await controller.createFollowUp(
        testPatientId,
        createFollowUpDto,
        {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        },
      );

      expect(result).toBeDefined();
      expect(result.message).toBe('Follow-up created successfully');
      expect(result.visit).toBeDefined();
      expect(result.visit.visit_type).toBe(VisitType.FollowUp);
      expect(result.visit.next_follow_up_date).toEqual(
        createFollowUpDto.visit_details.next_follow_up_date,
      );
      expect(result.visit.notes).toBe(createFollowUpDto.visit_details.notes);
      expect(result.patient).toBeDefined();
      expect(result.patient.primaryPhoneNumber).toBe(
        createFollowUpDto.patient_info_update.primaryPhoneNumber,
      );
      expect(result.patient.emailAddress).toBe(
        createFollowUpDto.patient_info_update.emailAddress,
      );

      // Verify the patient was updated in the database
      const updatedPatient = await prisma.patient.findUnique({
        where: { id: testPatientId },
      });
      expect(updatedPatient).not.toBeNull();
      expect(updatedPatient?.primaryPhoneNumber).toBe(
        createFollowUpDto.patient_info_update.primaryPhoneNumber,
      );
      expect(updatedPatient?.emailAddress).toBe(
        createFollowUpDto.patient_info_update.emailAddress,
      );
    });

    it('should create a follow-up visit with only required fields', async () => {
      const createFollowUpDto = {
        visit_details: {
          visit_type: VisitType.FollowUp,
          next_follow_up_date: new Date('2024-04-01'),
          notes: 'Regular checkup',
          visit_sequence_id: 1,
        },
      };

      const result = await controller.createFollowUp(
        testPatientId,
        createFollowUpDto,
        {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        },
      );

      expect(result).toBeDefined();
      expect(result.message).toBe('Follow-up created successfully');
      expect(result.visit).toBeDefined();
      expect(result.visit.visit_type).toBe(VisitType.FollowUp);
      expect(result.visit.next_follow_up_date).toEqual(
        createFollowUpDto.visit_details.next_follow_up_date,
      );
      expect(result.visit.notes).toBe(createFollowUpDto.visit_details.notes);
      expect(result.patient).toBeDefined();

      // Verify the visit was created in the database
      const createdVisit = await prisma.patientVisit.findFirst({
        where: { patient_id: testPatientId },
        orderBy: { created_at: 'desc' },
      });
      expect(createdVisit).not.toBeNull();
      expect(createdVisit?.visit_type).toBe(VisitType.FollowUp);
      expect(createdVisit?.next_follow_up_date).toEqual(
        createFollowUpDto.visit_details.next_follow_up_date,
      );
      expect(createdVisit?.notes).toBe(createFollowUpDto.visit_details.notes);
    });

    it('should throw NotFoundException when patient does not exist', async () => {
      const createFollowUpDto = {
        visit_details: {
          visit_type: VisitType.FollowUp,
          next_follow_up_date: new Date('2024-04-01'),
          notes: 'Regular checkup',
          visit_sequence_id: 1,
        },
      };

      await expect(
        controller.createFollowUp(faker.string.uuid(), createFollowUpDto, {
          user: { sub: testUser.id, role: 'Admin', facility_id: null },
        }),
      ).rejects.toThrow('Patient not found');
    });
  });
});
