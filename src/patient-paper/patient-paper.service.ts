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

  private async resolvePainSeverityId(
    painSeverityId?: string | null,
    painSeverityName?: string | null,
  ) {
    if (painSeverityName !== undefined) {
      const normalizedName = painSeverityName?.trim();
      if (!normalizedName) return null;
      const painSeverity = await this.prisma.painSeverity.findFirst({
        where: {
          name: { equals: normalizedName, mode: 'insensitive' },
          deleted_at: null,
        },
        select: { id: true },
      });
      if (!painSeverity) {
        throw new BadRequestException(
          `Pain severity '${painSeverityName}' does not exist`,
        );
      }
      return painSeverity.id;
    }

    return painSeverityId ?? undefined;
  }

  private normalizePlaceOfDeath(value?: string | null) {
    if (!value) return null;
    if (value === 'Home' || value === 'HealthFacility' || value === 'Other') {
      return { placeOfDeath: value as 'Home' | 'HealthFacility' | 'Other' };
    }
    return { placeOfDeath: 'Other' as const, otherLocation: value };
  }

  private parseDeathDate(value?: string | Date | null) {
    if (!value) return null;
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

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

      const { deathInfo, enrollmentInfo, ...payload } = dto as any;
      const resolvedPainSeverityId = await this.resolvePainSeverityId(
        enrollmentInfo?.painSeverityId,
        enrollmentInfo?.painSeverity,
      );

      const created = await this.prisma.patient.create({
        data: {
          ...payload,
          firstname: payload.firstname ?? null,
          lastname: payload.lastname ?? null,
          idType: payload.idType ?? null,
          idNumber: payload.idNumber ?? null,
          passportNumber: payload.passportNumber ?? null,
          applicationNumber: payload.applicationNumber ?? null,
          refugeeNumber: payload.refugeeNumber ?? null,
          refugeeCamp: payload.refugeeCamp ?? null,
          ubuntuHealthId: payload.ubuntuHealthId ?? null,
          yearOfBirth: payload.yearOfBirth ?? null,
          age: payload.age ?? null,
          gender: payload.gender ?? null,
          maritalStatus: payload.maritalStatus ?? null,
          primaryPhoneNumber: payload.primaryPhoneNumber ?? null,
          secondaryPhoneNumber: payload.secondaryPhoneNumber ?? null,
          emailAddress: payload.emailAddress ?? null,
          nationality: payload.nationality ?? null,
          province: payload.province ?? null,
          district: payload.district ?? null,
          sector: payload.sector ?? null,
          cell: payload.cell ?? null,
          village: payload.village ?? null,
          livingAddress: payload.livingAddress ?? null,
          settlementArea: payload.settlementArea ?? null,
          accessToElectricity: payload.accessToElectricity ?? null,
          latitude: payload.latitude ?? null,
          longitude: payload.longitude ?? null,
          modeOfTransport: payload.modeOfTransport ?? null,
          occupation: payload.occupation ?? null,
          occupationOther: payload.occupationOther ?? null,
          income: payload.income ?? null,
          familySize: payload.familySize ?? null,
          nextOfKinNames: payload.nextOfKinNames ?? null,
          nextOfKinRelation: payload.nextOfKinRelation ?? null,
          nextOfKinPhoneNumber: payload.nextOfKinPhoneNumber ?? null,
          hivStatus: payload.hivStatus ?? null,
          createdBy: payload.createdBy,
          dobType: payload.dobType ?? null,
          dateOfBirth: payload.dateOfBirth ? new Date(payload.dateOfBirth) : null,
          admissionDate: payload.admissionDate ? new Date(payload.admissionDate) : null,
          enrollmentDate: payload.enrollmentDate
            ? new Date(payload.enrollmentDate)
            : null,
          outcome: payload.outcome ?? null,
          status: payload.status ?? null,
          cancerDiagnosisId: payload.cancerDiagnosisId
            ? String(payload.cancerDiagnosisId)
            : null,
          referredFromFacilityId: payload.referredFromFacilityId
            ? String(payload.referredFromFacilityId)
            : null,
          registrationSource: 1,
          emrPatientId: payload.emrPatientId ?? null,
          hospitalisedId: payload.hospitalisedId ?? null,
          freeTextDiagnosis: payload.freeTextDiagnosis ?? null,
          painScore: payload.painScore ?? null,
          painMedicine: payload.painMedicine ?? null,
          otherPainMedicine: payload.otherPainMedicine ?? null,
          placeOfDeath: payload.placeOfDeath ?? null,
          dateOfDeath: payload.dateOfDeath ?? null,
          selectedFacilityType: payload.selectedFacilityType ?? null,
          painSeverityId:
            enrollmentInfo !== undefined ? resolvedPainSeverityId ?? null : null,
          facilityId: user.facility_id, // Always override with user context
        },
      });

      if (deathInfo?.dateOfDeath && deathInfo?.placeOfDeath) {
        const parsedDate = this.parseDeathDate(deathInfo.dateOfDeath);
        const parsedPlace = this.normalizePlaceOfDeath(deathInfo.placeOfDeath);
        if (parsedDate && parsedPlace) {
          await (this.prisma as any).patientDeath.upsert({
            where: { patientId: created.id },
            update: {
              dateOfDeath: parsedDate,
              placeOfDeath: parsedPlace.placeOfDeath,
              otherLocation: deathInfo.otherLocation ?? parsedPlace.otherLocation ?? null,
              causeOfDeath: deathInfo.causeOfDeath ?? null,
              recordedById: user?.id ?? user?.sub ?? null,
            },
            create: {
              patientId: created.id,
              dateOfDeath: parsedDate,
              placeOfDeath: parsedPlace.placeOfDeath,
              otherLocation: deathInfo.otherLocation ?? parsedPlace.otherLocation ?? null,
              causeOfDeath: deathInfo.causeOfDeath ?? null,
              recordedById: user?.id ?? user?.sub ?? null,
            },
          });
        }
      }

      return created;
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
      const { deathInfo, enrollmentInfo, ...payload } = updatePatientDto as any;
      const resolvedPainSeverityId = await this.resolvePainSeverityId(
        enrollmentInfo?.painSeverityId,
        enrollmentInfo?.painSeverity,
      );

      const updated = await this.prisma.patient.update({
        where: { id },
        data: {
          ...payload,
          ...(enrollmentInfo !== undefined
            ? { painSeverityId: resolvedPainSeverityId ?? null }
            : {}),
        },
      });

      if (deathInfo !== undefined) {
        const parsedDate = this.parseDeathDate(deathInfo?.dateOfDeath ?? null);
        const parsedPlace = this.normalizePlaceOfDeath(
          deathInfo?.placeOfDeath ?? null,
        );
        if (!parsedDate || !parsedPlace) {
          await (this.prisma as any).patientDeath.deleteMany({
            where: { patientId: id },
          });
        } else {
          await (this.prisma as any).patientDeath.upsert({
            where: { patientId: id },
            update: {
              dateOfDeath: parsedDate,
              placeOfDeath: parsedPlace.placeOfDeath,
              otherLocation: deathInfo.otherLocation ?? parsedPlace.otherLocation ?? null,
              causeOfDeath: deathInfo.causeOfDeath ?? null,
              recordedById: user?.id ?? user?.sub ?? null,
            },
            create: {
              patientId: id,
              dateOfDeath: parsedDate,
              placeOfDeath: parsedPlace.placeOfDeath,
              otherLocation: deathInfo.otherLocation ?? parsedPlace.otherLocation ?? null,
              causeOfDeath: deathInfo.causeOfDeath ?? null,
              recordedById: user?.id ?? user?.sub ?? null,
            },
          });
        }
      }

      return updated;
    } catch (error) {
      console.error('[ERROR] Update patient failed:', error);
      throw error;
    }
  }
}
