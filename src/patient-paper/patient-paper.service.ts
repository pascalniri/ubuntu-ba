import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaperPatientDto } from './dto/create-patient.dto';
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

  // src/patient-paper/patient-paper.service.ts

  async create(dto: CreatePaperPatientDto, user: any) {
    if (!dto.createdBy || typeof dto.createdBy !== 'string') {
      throw new BadRequestException(
        'createdBy is required and must be a string',
      );
    }
    if (!user.facility_id) {
      throw new BadRequestException(
        'User is not associated with any facility. Cannot create patient.',
      );
    }
    // Audit log
    console.log(
      `[AUDIT] User ${user.id} (${user.role}) created a patient with UbuntuHealthId: ${dto.ubuntuHealthId}`,
    );
    try {
      // Validate enums explicitly (optional, for early feedback)
      if (dto.idType && !Object.values(IdType).includes(dto.idType)) {
        throw new BadRequestException('Invalid idType');
      }
      if (!Object.values(Gender).includes(dto.gender)) {
        throw new BadRequestException('Invalid gender');
      }
      if (
        dto.maritalStatus &&
        !Object.values(MaritalStatus).includes(dto.maritalStatus)
      ) {
        throw new BadRequestException('Invalid maritalStatus');
      }
      if (
        dto.settlementArea &&
        !Object.values(SettlementArea).includes(dto.settlementArea)
      ) {
        throw new BadRequestException('Invalid settlementArea');
      }
      if (
        dto.accessToElectricity &&
        !Object.values(ElectricityAccess).includes(dto.accessToElectricity)
      ) {
        throw new BadRequestException('Invalid accessToElectricity');
      }
      if (dto.hivStatus && !Object.values(HIVStatus).includes(dto.hivStatus)) {
        throw new BadRequestException('Invalid hivStatus');
      }

      return await this.prisma.patient.create({
        data: {
          ...dto,
          firstname: dto.firstname ?? null,
          lastname: dto.lastname ?? null,
          idType: dto.idType ?? null,
          idNumber: dto.idNumber ?? null,
          passportNumber: dto.passportNumber ?? null,
          applicationNumber: dto.applicationNumber ?? null,
          refugeeNumber: dto.refugeeNumber ?? null,
          refugeeCamp: dto.refugeeCamp ?? null,
          ubuntuHealthId: dto.ubuntuHealthId ?? null,
          yearOfBirth: dto.yearOfBirth ?? null,
          age: dto.age ?? null,
          gender: dto.gender ?? null,
          maritalStatus: dto.maritalStatus ?? null,
          primaryPhoneNumber: dto.primaryPhoneNumber ?? null,
          secondaryPhoneNumber: dto.secondaryPhoneNumber ?? null,
          emailAddress: dto.emailAddress ?? null,
          nationality: dto.nationality ?? null,
          province: dto.province ?? null,
          district: dto.district ?? null,
          sector: dto.sector ?? null,
          cell: dto.cell ?? null,
          village: dto.village ?? null,
          livingAddress: dto.livingAddress ?? null,
          settlementArea: dto.settlementArea ?? null,
          accessToElectricity: dto.accessToElectricity ?? null,
          latitude: dto.latitude ?? null,
          longitude: dto.longitude ?? null,
          modeOfTransport: dto.modeOfTransport ?? null,
          occupation: dto.occupation ?? null,
          occupationOther: dto.occupationOther ?? null,
          income: dto.income ?? null,
          familySize: dto.familySize ?? null,
          nextOfKinNames: dto.nextOfKinNames ?? null,
          nextOfKinRelation: dto.nextOfKinRelation ?? null,
          nextOfKinPhoneNumber: dto.nextOfKinPhoneNumber ?? null,
          hivStatus: dto.hivStatus ?? null,
          createdBy: dto.createdBy,
          dobType: dto.dobType ?? null,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
          admissionDate: dto.admissionDate ? new Date(dto.admissionDate) : null,
          enrollmentDate: dto.enrollmentDate
            ? new Date(dto.enrollmentDate)
            : null,
          outcome: dto.outcome ?? null,
          status: dto.status ?? null,
          cancerDiagnosisId: dto.cancerDiagnosisId
            ? String(dto.cancerDiagnosisId)
            : null,
          referredFromFacilityId: dto.referredFromFacilityId
            ? String(dto.referredFromFacilityId)
            : null,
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
          facilityId: user.facility_id, // Always override with user context
        },
      });
    } catch (error) {
      console.error('Patient create error:', error);
      throw error;
    }
  }

  async findAll(user: any, page = 1, limit = 10, filters: any = {}) {
    // Support filters: search, firstname, lastname, ubuntuHealthId, idType, idNumber, passportNumber, refugeeNumber, gender, nationality
    const {
      search,
      firstname,
      lastname,
      ubuntuHealthId,
      idType,
      idNumber,
      passportNumber,
      refugeeNumber,
      gender,
      nationality,
    } = filters;

    if (!user.facility_id && user.role !== 'Admin') {
      throw new BadRequestException(
        'User is not associated with any facility. Cannot filter patients.',
      );
    }

    const skip = (page - 1) * limit;
    const where: any = {
      registrationSource: 1,
      AND: [],
    };
    if (user.role !== 'Admin') {
      where.facilityId = user.facility_id;
    }
    if (search) {
      where.AND.push({
        OR: [
          { firstname: { contains: search, mode: 'insensitive' } },
          { lastname: { contains: search, mode: 'insensitive' } },
          { ubuntuHealthId: { contains: search, mode: 'insensitive' } },
          { idNumber: { contains: search, mode: 'insensitive' } },
          { passportNumber: { contains: search, mode: 'insensitive' } },
          { refugeeNumber: { contains: search, mode: 'insensitive' } },
        ],
      });
    }
    if (firstname)
      where.AND.push({
        firstname: { contains: firstname, mode: 'insensitive' },
      });
    if (lastname)
      where.AND.push({ lastname: { contains: lastname, mode: 'insensitive' } });
    if (ubuntuHealthId)
      where.AND.push({
        ubuntuHealthId: { contains: ubuntuHealthId, mode: 'insensitive' },
      });
    if (idType) where.AND.push({ idType });
    if (idNumber)
      where.AND.push({ idNumber: { contains: idNumber, mode: 'insensitive' } });
    if (passportNumber)
      where.AND.push({
        passportNumber: { contains: passportNumber, mode: 'insensitive' },
      });
    if (refugeeNumber)
      where.AND.push({
        refugeeNumber: { contains: refugeeNumber, mode: 'insensitive' },
      });
    if (gender) where.AND.push({ gender });
    if (nationality)
      where.AND.push({
        nationality: { contains: nationality, mode: 'insensitive' },
      });

    const [patients, total] = await Promise.all([
      this.prisma.patient.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.patient.count({ where }),
    ]);
    return {
      data: patients,
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    };
  }

  async findOne(id: string, user: any) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
    });
    if (!patient) {
      throw new BadRequestException('Patient not found');
    }
    if (user.role !== 'Admin' && patient.facilityId !== user.facility_id) {
      throw new BadRequestException('Access denied: not your facility');
    }
    return patient;
  }

  async remove(id: string, user: any) {
    const patient = await this.findOne(id, user);
    // Audit log
    console.log(`[AUDIT] User ${user.id} (${user.role}) deleted patient ${id}`);
    return this.prisma.patient.delete({
      where: { id },
    });
  }

  async update(
    id: string,
    updatePatientDto: Partial<CreatePaperPatientDto>,
    user: any,
  ) {
    try {
      // Admin can update any, others only their facility's patients
      const patient = await this.prisma.patient.findUnique({ where: { id } });
      if (!patient) {
        throw new BadRequestException('Patient not found');
      }
      if (user.role !== 'Admin' && patient.facilityId !== user.facility_id) {
        throw new BadRequestException('Access denied: not your facility');
      }
      // Audit log
      console.log(
        `[AUDIT] User ${user.id} (${user.role}) updated patient ${id}`,
      );
      console.log('[DEBUG] Update DTO:', updatePatientDto);
      return await this.prisma.patient.update({
        where: { id },
        data: updatePatientDto,
      });
    } catch (error) {
      console.error('[ERROR] Update patient failed:', error);
      throw error;
    }
  }
}
