// src/patient-paper/patient-paper.service.ts

import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import {
  IdType,
  Gender,
  MaritalStatus,
  SettlementArea,
  ElectricityAccess,
  HIVStatus,
} from '@prisma/client';

@Injectable()
export class PatientPaperService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePatientDto) {
    try {
      if (!dto.createdBy) {
        throw new BadRequestException('createdBy is required');
      }
      // Validate enums explicitly (optional, for early feedback)
      if (dto.idType && !Object.values(IdType).includes(dto.idType)) {
        throw new BadRequestException('Invalid idType');
      }
      if (!Object.values(Gender).includes(dto.gender)) {
        throw new BadRequestException('Invalid gender');
      }
      if (dto.maritalStatus && !Object.values(MaritalStatus).includes(dto.maritalStatus)) {
        throw new BadRequestException('Invalid maritalStatus');
      }
      if (dto.settlementArea && !Object.values(SettlementArea).includes(dto.settlementArea)) {
        throw new BadRequestException('Invalid settlementArea');
      }
      if (dto.accessToElectricity && !Object.values(ElectricityAccess).includes(dto.accessToElectricity)) {
        throw new BadRequestException('Invalid accessToElectricity');
      }
      if (dto.hivStatus && !Object.values(HIVStatus).includes(dto.hivStatus)) {
        throw new BadRequestException('Invalid hivStatus');
      }

      return await this.prisma.patient.create({
        data: {
            firstname: dto.firstname,
            lastname: dto.lastname,
            idType: dto.idType,
            idNumber: dto.idNumber,
            passportNumber: dto.passportNumber,
            applicationNumber: dto.applicationNumber,
            refugeeNumber: dto.refugeeNumber,
            refugeeCamp: dto.refugeeCamp,
            ubuntuHealthId: dto.ubuntuHealthId,
            yearOfBirth: dto.yearOfBirth,
            age: dto.age,
            gender: dto.gender,
            maritalStatus: dto.maritalStatus,
            primaryPhoneNumber: dto.primaryPhoneNumber,
            secondaryPhoneNumber: dto.secondaryPhoneNumber,
            emailAddress: dto.emailAddress,
            nationality: dto.nationality,
            province: dto.province,
            district: dto.district,
            sector: dto.sector,
            cell: dto.cell,
            village: dto.village,
            livingAddress: dto.livingAddress,
            settlementArea: dto.settlementArea,
            accessToElectricity: dto.accessToElectricity,
            latitude: dto.latitude,
            longitude: dto.longitude,
            modeOfTransport: dto.modeOfTransport,
            occupation: dto.occupation,
            occupationOther: dto.occupationOther,
            income: dto.income,
            familySize: dto.familySize,
            nextOfKinNames: dto.nextOfKinNames,
            nextOfKinRelation: dto.nextOfKinRelation,
            nextOfKinPhoneNumber: dto.nextOfKinPhoneNumber,
            hivStatus: dto.hivStatus,
            createdBy: dto.createdBy,
            dobType: dto.dobType,
            dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
            admissionDate: dto.admissionDate ? new Date(dto.admissionDate) : undefined,
            enrollmentDate: dto.enrollmentDate ? new Date(dto.enrollmentDate) : undefined,
            outcome: dto.outcome,
            status: dto.status,
            cancerDiagnosisId: dto.cancerDiagnosisId ? String(dto.cancerDiagnosisId) : undefined,
            referredFromFacilityId: dto.referredFromFacilityId ? String(dto.referredFromFacilityId) : undefined,
            registrationSource: 1,
            emrPatientId: dto.emrPatientId ?? null,
            hospitalisedId: dto.hospitalisedId ?? null,
            freeTextDiagnosis: dto.freeTextDiagnosis ?? null,
            painScore: dto.painScore ?? null,
            painMedicine: dto.painMedicine ?? null,
            otherPainMedicine: dto.otherPainMedicine ?? null,
            placeOfDeath: dto.placeOfDeath ?? null,
            dateOfDeath: dto.dateOfDeath ?? null,
            selectedFacilityType: dto.selectedFacilityType ?? null,
            facilityId: dto.facilityId ?? null,
        },
      });
    } catch (error) {
      console.error('Patient create error:', error);
      throw error;
    }
  }

  findAll() {
    return this.prisma.patient.findMany({
      where: { registrationSource: 1 },
    });
  }

  findOne(id: string) {
    return this.prisma.patient.findUnique({
      where: { id },
    });
  }

  async remove(id: string) {
    return this.prisma.patient.delete({
      where: { id },
    });
  }
}
