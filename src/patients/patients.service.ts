import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { FindAllPatientsDto } from './dto/find-all-patients.dto';
import { Prisma } from '@prisma/client';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateVisitDto } from './dto/update-visit.dto';
import { CreatePatientEnrollmentDto } from './dto/create-patient-enrollment.dto';
import { CreatePalliativeCareDto } from './dto/create-palliative-care.dto';
import { CreateFollowUpDto } from './dto/create-follow-up.dto';

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  // Ensure only the patient's current facility (or Admin) can modify their data
  private async assertCanEditCurrentFacility(patientId: string, user: any) {
    if (user?.role === 'Admin') return; // Admin bypass
    const patient = await this.findOne(patientId, user); // also verifies membership-based visibility
    if (patient.facilityId !== user?.facility_id) {
      throw new BadRequestException('You can view but not update this patient from your facility');
    }
  }

  async create(createPatientDto: CreatePatientDto, user: any) {
    const { sub: userId, role, facility_id } = user;
    const data: any = {
      ...createPatientDto,
      dateOfBirth: new Date(createPatientDto.dateOfBirth),
      createdByUser: {
        connect: {
          id: userId,
        },
      },
    };
    // Always set facility relation for non-admins
    if (role && role !== 'Admin' && facility_id) {
      data.facility = { connect: { id: facility_id } };
    }

    try {
      const created = await this.prisma.patient.create({
        data,
      });
      // Create membership if facility set
      if (created.facilityId) {
        await (this.prisma as any).patientFacilityMembership.create({
          data: { patientId: created.id, facilityId: created.facilityId, isCurrent: true, start_at: new Date() },
        });
      }
      return created;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          const field = error.meta?.target?.[0];
          let message = 'A record with this value already exists.';

          if (field === 'ubuntuHealthId') {
            message = 'A patient with this Ubuntu Health ID already exists.';
          } else if (field === 'idNumber') {
            message = 'A patient with this ID number already exists.';
          } else if (field === 'passportNumber') {
            message = 'A patient with this passport number already exists.';
          } else if (field === 'refugeeNumber') {
            message = 'A patient with this refugee number already exists.';
          }

          throw new ConflictException(message);
        }
      }
      throw error;
    }
  }

  async findAll(query: FindAllPatientsDto, user: any) {
    const {
      page = 1,
      limit = 10,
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
    } = query;

    // Derive user identity safely for audit log
    const auditUserId = user?.id ?? user?.sub ?? 'anonymous';
    const auditUserRole = user?.role ?? 'UnknownRole';
    console.log(
      `[AUDIT] User ${auditUserId} (${auditUserRole}) requested patient list, page ${page}, limit ${limit}, filters:`,
      {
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
      },
    );

    const skip = (page - 1) * limit;

    const where: any = {
      deleted_at: null,
      AND: [],
    };
    if (auditUserRole !== 'Admin' && user?.facility_id) {
      // Show patients if current facility matches OR there's a membership for this facility
      where.AND.push({
        OR: [
          { facilityId: user.facility_id },
          { memberships: { some: { facilityId: user.facility_id } } },
        ],
      });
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

    const total = await this.prisma.patient.count({ where });

    const patients = await (this.prisma as any).patient.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { created_at: 'desc' },
      include: {
        enrollment: {
          include: {
            facility: true,
          },
        },
        palliative_care: true,
      memberships: { include: { facility: true } },
      },
    });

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
    const where: any = {
      id,
      deleted_at: null,
      AND: [],
    };
    if (user.role !== 'Admin') {
      where.AND.push({
        OR: [
          { facilityId: user.facility_id },
          { memberships: { some: { facilityId: user.facility_id } } },
        ],
      });
    }
    const patient = await (this.prisma as any).patient.findFirst({
      where,
      include: {
        enrollment: true,
        palliative_care: true,
      memberships: { include: { facility: true }, orderBy: { start_at: 'desc' } },
      },
    });

    if (!patient) {
      throw new NotFoundException(`Patient not found or access denied`);
    }

    return patient;
  }

  async update(id: string, updatePatientDto: UpdatePatientDto, user: any) {
    const patient = await this.findOne(id, user);
    // Only current facility can update the patient (origin can still view past records via membership)
    if (user.role !== 'Admin' && patient.facilityId !== user.facility_id) {
      throw new BadRequestException('You can view but not update this patient from your facility');
    }

    const data: Prisma.PatientUpdateInput = Object.entries(
      updatePatientDto,
    ).reduce((acc, [key, value]) => {
      if (key === 'createdBy') {
        // Skip this key, do not add to acc
      } else if (value === undefined) {
        acc[key] = { set: null };
      } else {
        acc[key] = value;
      }
      return acc;
    }, {} as Prisma.PatientUpdateInput);

    const updated = await this.prisma.patient.update({
      where: { id },
      data,
    });

    // If facility changed, rotate memberships
    if ((updatePatientDto as any).facilityId && (updatePatientDto as any).facilityId !== patient.facilityId) {
      const now = new Date();
      await (this.prisma as any).patientFacilityMembership.updateMany({
        where: { patientId: id, isCurrent: true },
        data: { isCurrent: false, end_at: now },
      });
      await (this.prisma as any).patientFacilityMembership.create({
        data: { patientId: id, facilityId: (updatePatientDto as any).facilityId, start_at: now, isCurrent: true },
      });
    }

    return updated;
  }

  async remove(id: string, user: any) {
    const patient = await this.findOne(id, user);
    return this.prisma.patient.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }

  async restore(id: string, user: any) {
    const patient = await this.prisma.patient.findFirst({
      where: { id, deleted_at: { not: null }, facilityId: user.facility_id },
    });

    if (!patient) {
      throw new NotFoundException(
        'Patient not found, not deleted, or access denied',
      );
    }

    return this.prisma.patient.update({
      where: { id },
      data: { deleted_at: null },
    });
  }

  async createVisit(
    patientId: string,
    createVisitDto: CreateVisitDto,
    userId: string,
    user: any,
  ) {
    await this.assertCanEditCurrentFacility(patientId, user);
    const data: any = {
      ...createVisitDto,
      next_follow_up_date: createVisitDto.next_follow_up_date
        ? new Date(createVisitDto.next_follow_up_date)
        : undefined,
      patient_id: patientId,
      attending_user_id: userId,
    };
    if (createVisitDto.discharge_datetime) {
      data.discharge_datetime = new Date(createVisitDto.discharge_datetime);
    }
    return this.prisma.patientVisit.create({ data });
  }

  async findAllVisits(patientId: string, user: any) {
    // Ensure viewer has access (current or historical membership)
    await this.findOne(patientId, user);
    return this.prisma.patientVisit.findMany({
      where: {
        patient_id: patientId,
        deleted_at: null,
      },
      orderBy: {
        visit_date: 'desc',
      },
    });
  }

  async findOneVisit(visitId: string, user: any) {
    const visit = await this.prisma.patientVisit.findFirst({
      where: {
        id: visitId,
        deleted_at: null,
      },
    });

    if (!visit) {
      throw new NotFoundException('Visit not found');
    }
    // Permission: ensure viewer can access the parent patient
    await this.findOne(visit.patient_id, user);
    return visit;
  }

  async updateVisit(visitId: string, updateVisitDto: UpdateVisitDto, user: any) {
    const existing = await this.prisma.patientVisit.findFirst({ where: { id: visitId, deleted_at: null } });
    if (!existing) throw new NotFoundException('Visit not found');
    await this.assertCanEditCurrentFacility(existing.patient_id, user);

    if (updateVisitDto.next_follow_up_date) {
      updateVisitDto.next_follow_up_date = new Date(
        updateVisitDto.next_follow_up_date,
      );
    }
    return this.prisma.patientVisit.update({
      where: {
        id: visitId,
      },
      data: updateVisitDto,
    });
  }

  async removeVisit(visitId: string, user: any) {
    const existing = await this.prisma.patientVisit.findFirst({ where: { id: visitId, deleted_at: null } });
    if (!existing) throw new NotFoundException('Visit not found');
    await this.assertCanEditCurrentFacility(existing.patient_id, user);

    return this.prisma.patientVisit.update({
      where: {
        id: visitId,
      },
      data: {
        deleted_at: new Date(),
      },
    });
  }

  async restoreVisit(visitId: string, user: any) {
    const visit = await this.prisma.patientVisit.findFirst({
      where: { id: visitId, deleted_at: { not: null } },
    });

    if (!visit) {
      throw new NotFoundException('Patient visit not found or not deleted');
    }
    await this.assertCanEditCurrentFacility(visit.patient_id, user);

    return this.prisma.patientVisit.update({
      where: { id: visitId },
      data: { deleted_at: null },
    });
  }

  async createEnrollment(
    patientId: string,
    createPatientEnrollmentDto: CreatePatientEnrollmentDto,
    userId: string,
    user: any,
  ) {
    await this.assertCanEditCurrentFacility(patientId, user);
    // Ensure patient exists before creating related enrollment/visit to provide clear NotFound error
    const patientExists = await this.prisma.patient.findFirst({
      where: { id: patientId, deleted_at: null },
    });
    if (!patientExists) {
      throw new NotFoundException('Patient not found');
    }
    const { enrollmentInfo, visitInfo } = createPatientEnrollmentDto;
    // Pass user object to findOne for facility check. Assume userId is the user's id, so fetch user object if needed.
    // For now, skip facility check here, as enrollment is always for an existing patient already checked elsewhere.
    // Facility requirement logic: required when transferIn OR isSelfReferred; optional only when notReferred
    const transferFlag = !!enrollmentInfo?.transferIn;
    const selfFlag = !!enrollmentInfo?.isSelfReferred;
    const notRefFlag = !!enrollmentInfo?.notReferred;

    // Use DTO validation method for facilityId
    try {
      CreatePatientEnrollmentDto.validateFacilityId(enrollmentInfo);
    } catch (err) {
      throw new BadRequestException(err.message);
    }
    // If explicitly not referred, normalize other flags and clear facilityId
    if (notRefFlag) {
      enrollmentInfo.transferIn = false;
      enrollmentInfo.isSelfReferred = false;
      if (!enrollmentInfo.facilityId) {
        // ensure undefined rather than accidental stale value
        delete (enrollmentInfo as any).facilityId;
      }
    }
    let facility: any = null;
    if (enrollmentInfo?.facilityId) {
      facility = await this.prisma.facility.findUnique({
        where: { id: enrollmentInfo.facilityId },
      });
      if (!facility) throw new NotFoundException('Facility not found');
    }

    // Normalize mutually exclusive referral flags
    const transferIn = !!enrollmentInfo.transferIn;
    const isSelfReferred = !!enrollmentInfo.isSelfReferred;
    const notReferred = !!enrollmentInfo.notReferred;

    const flagsSet = [transferIn, isSelfReferred, notReferred].filter(
      Boolean,
    ).length;
    if (flagsSet > 1) {
      throw new ConflictException(
        'Only one of transferIn, isSelfReferred, or notReferred can be true',
      );
    }

    // If none explicitly set, default logic: preserve provided booleans (all false) meaning not referred unspecified; keep stored as all false

    const visit = await this.prisma.patientVisit.create({
      data: {
        ...visitInfo,
        next_follow_up_date: new Date(visitInfo.next_follow_up_date),
        patient_id: patientId,
        attending_user_id: userId,
      },
    });

    // Check if enrollment already exists
    const existingEnrollment = await this.prisma.patientEnrollment.findUnique({
      where: {
        patientId: patientId,
      },
    });

    let enrollment;
    if (existingEnrollment) {
      // Update existing enrollment
      const updateData: any = {
        enrollmentType: enrollmentInfo.enrollmentType,
        transferIn,
        ...({
          isSelfReferred: isSelfReferred && !transferIn && !notReferred,
          notReferred: notReferred && !transferIn && !isSelfReferred,
        } as any),
        registrationYear: enrollmentInfo.registrationYear,
        primaryDiagnosis: enrollmentInfo.primaryDiagnosis,
        diagnosisDate: new Date(enrollmentInfo.diagnosisDate),
        diagnosisStage: enrollmentInfo.diagnosisStage,
        secondaryDiagnoses: enrollmentInfo.secondaryDiagnoses,
  ecogScale: enrollmentInfo.ecogScale,
  ppsScale: enrollmentInfo.ppsScale,
        updated_at: new Date(),
      };
      if (enrollmentInfo.facilityId) {
        updateData.facilityId = enrollmentInfo.facilityId;
      } else if (notReferred) {
        updateData.facilityId = null; // explicit null when not referred
      }
      enrollment = await this.prisma.patientEnrollment.update({
        where: { patientId },
        data: updateData,
      });
    } else {
      // Create new enrollment
      const createData: any = {
        enrollmentType: enrollmentInfo.enrollmentType,
        transferIn,
        ...({
          isSelfReferred: isSelfReferred && !transferIn && !notReferred,
          notReferred: notReferred && !transferIn && !isSelfReferred,
        } as any),
        registrationYear: enrollmentInfo.registrationYear,
        primaryDiagnosis: enrollmentInfo.primaryDiagnosis,
        diagnosisDate: new Date(enrollmentInfo.diagnosisDate),
        diagnosisStage: enrollmentInfo.diagnosisStage,
        secondaryDiagnoses: enrollmentInfo.secondaryDiagnoses,
  ecogScale: enrollmentInfo.ecogScale,
  ppsScale: enrollmentInfo.ppsScale,
        patient: { connect: { id: patientId } },
      };
      if (enrollmentInfo.facilityId) {
        // Use relation connect since client rejects raw facilityId in create
        createData.facility = { connect: { id: enrollmentInfo.facilityId } };
      }
      enrollment = await this.prisma.patientEnrollment.create({
        data: createData,
      });
    }

    return { enrollmentInfo: enrollment, visitInfo: visit };
  }

  async createPalliativeCare(
    id: string,
    createPalliativeCareDto: CreatePalliativeCareDto,
    user?: any,
  ) {
    if (user) {
      await this.assertCanEditCurrentFacility(id, user);
    }
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        palliative_care: true,
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const { safari_concept_scale, traditional_medicine, ...rest } = createPalliativeCareDto;
    // Debug logs for incoming payload
    console.log('Received safari_concept_scale:', safari_concept_scale);
    console.log('Received traditional_medicine:', traditional_medicine);
    const data: any = { ...rest };
    if (safari_concept_scale) {
      data.safari_concept_scale = safari_concept_scale;
    }
    if (traditional_medicine) {
      data.traditional_medicine = traditional_medicine;
    }
    let saved;
    if (patient.palliative_care) {
      saved = await this.prisma.patientPalliativeCare.update({
        where: { id: patient.palliative_care.id },
        data,
      });
    } else {
      saved = await this.prisma.patientPalliativeCare.create({
        data: {
          ...data,
          patient: {
            connect: { id },
          },
        },
      });
    }

    // Record history snapshot (best-effort; don't block main op)
    try {
      await (this.prisma as any).patientPalliativeCareHistory.create({
        data: {
          patientId: id,
          snapshot: {
            ...saved,
          },
          changed_by: user?.sub || user?.email || null,
        },
      });
    } catch (e) {
      console.warn('Failed to save palliative care history snapshot:', e);
    }

    return saved;
  }

  async getPalliativeCareHistory(patientId: string, user: any) {
    // Authorization via findOne (scopes by facility/memberships)
    await this.findOne(patientId, user);
    return (this.prisma as any).patientPalliativeCareHistory.findMany({
      where: { patientId },
      orderBy: { created_at: 'desc' },
    });
  }

  async createFollowUp(
    patientId: string,
    createFollowUpDto: CreateFollowUpDto,
    userId: string,
    user: any,
  ) {
    // Enforce facility check
    await this.findOne(patientId, user);

    // Create the follow-up visit
    const visit = await this.createVisit(
      patientId,
      createFollowUpDto.visit_details,
      userId,
      user,
    );

    // Update patient information if provided
    if (createFollowUpDto.patient_info_update) {
      await this.update(patientId, createFollowUpDto.patient_info_update, user);
    }

    // Update enrollment information if provided
    if (createFollowUpDto.enrollment_info_update) {
      await this.createEnrollment(
        patientId,
        createFollowUpDto?.enrollment_info_update,
        userId,
        user,
      );
    }

    // Update palliative care information if provided
    if (createFollowUpDto.palliative_care_info_update) {
      await this.createPalliativeCare(
        patientId,
        createFollowUpDto.palliative_care_info_update,
      );
    }

    return {
      message: 'Follow-up created successfully',
      visit,
      patient: await this.findOne(patientId, user),
    };
  }
}
