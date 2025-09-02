import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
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
  private readonly logger = new Logger(PatientsService.name);
  constructor(private prisma: PrismaService) {}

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
      return await this.prisma.patient.create({
        data,
      });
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

    const skip = (page - 1) * limit;

    const where: any = {
      deleted_at: null,
      AND: [],
    };
    if (auditUserRole !== 'Admin' && user?.facility_id) {
      // Only show patients with matching facility (ensure facility_id present)
      where.AND.push({ facilityId: user.facility_id });
      where.AND.push({ facilityId: { not: null } });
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

    const patients = await this.prisma.patient.findMany({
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
      where.AND.push({ facilityId: user.facility_id });
      where.AND.push({ facilityId: { not: null } });
    }
    const patient = await this.prisma.patient.findFirst({
      where,
      include: {
        enrollment: true,
        palliative_care: true,
      },
    });

    if (!patient) {
      throw new NotFoundException(`Patient not found or access denied`);
    }

    return patient;
  }

  // Allow read access for Admins, patient's current facility, and facilities involved in active transfers
  async findOneReadable(id: string, user: any) {
    // First try strict find (current facility or admin)
    try {
      return await this.findOne(id, user);
    } catch (e) {
      // If not found due to facility restriction, check transfer involvement
      if (user?.role === 'Admin') throw e; // Admin should have passed above
      const patient = await this.prisma.patient.findFirst({ where: { id, deleted_at: null } });
      if (!patient) throw e;
      // Check if user's facility is either origin or destination in any transfer for this patient
      if (!user?.facility_id) throw e;
      const involved = await (this.prisma as any).patientTransfer.findFirst({
        where: {
          patientId: id,
          OR: [
            { fromFacilityId: user.facility_id },
            { toFacilityId: user.facility_id },
          ],
        },
      });
      if (!involved) throw e;
      // Return patient with limited includes
      return this.prisma.patient.findFirst({
        where: { id, deleted_at: null },
        include: {
          enrollment: true,
          palliative_care: true,
        },
      });
    }
  }

  async update(id: string, updatePatientDto: UpdatePatientDto, user: any) {
    const patient = await this.findOne(id, user);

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

    return this.prisma.patient.update({
      where: { id },
      data,
    });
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
    user?: any,
  ) {
    // Only current facility (or Admin) can create a visit
    if (user) {
      await this.findOne(patientId, user);
    }
    return this.prisma.patientVisit.create({
      data: {
        ...createVisitDto,
        next_follow_up_date: createVisitDto.next_follow_up_date
          ? new Date(createVisitDto.next_follow_up_date)
          : undefined,
        patient_id: patientId,
        attending_user_id: userId,
      },
    });
  }

  async findAllVisits(patientId: string, user?: any) {
    // Enforce readable access
    if (user) {
      await this.findOneReadable(patientId, user);
    }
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

  async findOneVisit(visitId: string) {
    const visit = await this.prisma.patientVisit.findFirst({
      where: {
        id: visitId,
        deleted_at: null,
      },
    });

    if (!visit) {
      throw new NotFoundException('Visit not found');
    }

    return visit;
  }

  async updateVisit(visitId: string, updateVisitDto: UpdateVisitDto, user?: any) {
    const visit = await this.findOneVisit(visitId);
    if (user) {
      await this.findOne(visit.patient_id, user);
    }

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

  async removeVisit(visitId: string, user?: any) {
    const visit = await this.findOneVisit(visitId);
    if (user) {
      await this.findOne(visit.patient_id, user);
    }

    return this.prisma.patientVisit.update({
      where: {
        id: visitId,
      },
      data: {
        deleted_at: new Date(),
      },
    });
  }

  async restoreVisit(visitId: string, user?: any) {
    const visit = await this.prisma.patientVisit.findFirst({
      where: { id: visitId, deleted_at: { not: null } },
    });

    if (!visit) {
      throw new NotFoundException('Patient visit not found or not deleted');
    }

    if (user) {
      await this.findOne(visit.patient_id, user);
    }
    return this.prisma.patientVisit.update({
      where: { id: visitId },
      data: { deleted_at: null },
    });
  }

  async createEnrollment(
    patientId: string,
    createPatientEnrollmentDto: CreatePatientEnrollmentDto,
    userId: string,
    user?: any,
  ) {
    // Only current facility (or Admin) can create/update enrollment
    if (user) {
      await this.findOne(patientId, user);
    }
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
    // Only current facility (or Admin) can create/update palliative care
    if (user) {
      await this.findOne(id, user);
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
    if (patient.palliative_care) {
      return this.prisma.patientPalliativeCare.update({
        where: { id: patient.palliative_care.id },
        data,
      });
    }
    return this.prisma.patientPalliativeCare.create({
      data: {
        ...data,
        patient: {
          connect: { id },
        },
      },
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

  // ====== Transfer Workflow ======
  async requestTransfer(patientId: string, dto: any, user: any) {
  this.logger.log(`[TRANSFER][REQUEST] user=${user?.sub ?? user?.id ?? 'unknown'} role=${user?.role ?? 'unknown'} facility=${user?.facility_id ?? 'none'} patientId=${patientId}`);
    const patient = await this.prisma.patient.findFirst({ where: { id: patientId, deleted_at: null } });
    if (!patient) throw new NotFoundException('Patient not found');

    // Better messaging and authorization checks
    if (!patient.facilityId) {
      throw new BadRequestException('Patient has no assigned facility. Assign/enroll the patient to your facility before initiating a transfer.');
    }
    if (user?.role !== 'Admin' && patient.facilityId !== user?.facility_id) {
      this.logger.warn(`[TRANSFER][DENY] Facility mismatch patientFacility=${patient.facilityId} userFacility=${user?.facility_id ?? 'none'}`);
      // Add helpful details for debugging facility mismatches
      try {
        const [patientFacility, userFacility] = await Promise.all([
          this.prisma.facility.findUnique({ where: { id: patient.facilityId } }),
          user?.facility_id ? this.prisma.facility.findUnique({ where: { id: user.facility_id } }) : Promise.resolve(null),
        ]);
        const pf = patientFacility?.name || patient.facilityId;
        const uf = userFacility?.name || user?.facility_id || 'Unknown';
        throw new BadRequestException(
          `You can only transfer patients from your facility (Patient facility: ${pf}; Your facility: ${uf})`
        );
      } catch (e) {
        // Fallback if facility lookup fails
        throw new BadRequestException('You can only transfer patients from your facility');
      }
    }

    const toFacilityId: string = dto.toFacilityId;
    if (!toFacilityId) throw new BadRequestException('Destination facility is required');
    if (toFacilityId === patient.facilityId) {
      throw new BadRequestException('Cannot transfer to the same facility');
    }
    const toFacility = await this.prisma.facility.findUnique({ where: { id: toFacilityId } });
    if (!toFacility) throw new NotFoundException('Destination facility not found');

    // Map frontend/backward-compatible fields
    const reason: string | null = dto?.reason ?? dto?.transferReason ?? null;
    const notes: string | null = dto?.notes ?? dto?.transferNotes ?? null;
    const urgencyRaw: string | null = dto?.urgencyLevel ?? null;
    const urgency = urgencyRaw ? String(urgencyRaw).toUpperCase() : 'ROUTINE';

  const transfer = await (this.prisma as any).patientTransfer.create({
      data: {
        patientId,
        fromFacilityId: patient.facilityId,
        toFacilityId,
        reason,
        notes,
        urgency,
        contactPerson: dto.contactPerson ?? null,
        contactPhone: dto.contactPhone ?? null,
        created_by_user_id: user?.sub ?? user?.id ?? null,
      },
    });
  this.logger.log(`[TRANSFER][CREATED] id=${transfer?.id ?? 'unknown'} from=${patient.facilityId} to=${toFacilityId} urgency=${urgency}`);
    return { message: 'Transfer requested', transfer };
  }

  async listIncomingTransfers(user: any, includeStatuses?: string) {
    if (!user?.facility_id && user?.role !== 'Admin') throw new BadRequestException('No facility assigned');
    let statuses: string[] | undefined = undefined;
    if (includeStatuses) {
      statuses = String(includeStatuses)
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter((s) => ['REQUESTED', 'ACCEPTED', 'DECLINED', 'CANCELLED'].includes(s));
      if (statuses.length === 0) statuses = ['REQUESTED'];
    }
    const baseWhere: any = user?.role === 'Admin' ? {} : { toFacilityId: user.facility_id };
    const where: any = {
      ...baseWhere,
      ...(statuses && statuses.length
        ? { status: { in: statuses } }
        : { status: 'REQUESTED' }),
    };
  const transfers = await (this.prisma as any).patientTransfer.findMany({
      where,
      orderBy: { requestedAt: 'desc' },
      include: { patient: true, fromFacility: true, toFacility: true },
    });
    return { data: transfers };
  }

  async listOutgoingTransfers(user: any) {
    if (!user?.facility_id && user?.role !== 'Admin') throw new BadRequestException('No facility assigned');
    const where: any = user?.role === 'Admin' ? {} : { fromFacilityId: user.facility_id };
  const transfers = await (this.prisma as any).patientTransfer.findMany({
      where,
      orderBy: { requestedAt: 'desc' },
      include: { patient: true, fromFacility: true, toFacility: true },
    });
    return { data: transfers };
  }

  async acceptTransfer(transferId: string, user: any) {
  const t = await (this.prisma as any).patientTransfer.findUnique({ where: { id: transferId } });
    if (!t) throw new NotFoundException('Transfer not found');
    if (t.status !== 'REQUESTED') throw new BadRequestException('Only pending transfers can be accepted');
    if (user?.role !== 'Admin' && t.toFacilityId !== user?.facility_id) {
      throw new BadRequestException('Only the destination facility can accept this transfer');
    }
    const [updatedTransfer, updatedPatient] = await this.prisma.$transaction([
  (this.prisma as any).patientTransfer.update({ where: { id: transferId }, data: { status: 'ACCEPTED', acceptedAt: new Date() } }),
      this.prisma.patient.update({ where: { id: t.patientId }, data: { facility: { connect: { id: t.toFacilityId } } } }),
    ]);
    return { message: 'Transfer accepted and patient activated', transfer: updatedTransfer, patient: updatedPatient };
  }

  async declineTransfer(transferId: string, dto: any, user: any) {
  const t = await (this.prisma as any).patientTransfer.findUnique({ where: { id: transferId } });
    if (!t) throw new NotFoundException('Transfer not found');
    if (t.status !== 'REQUESTED') throw new BadRequestException('Only pending transfers can be declined');
    if (user?.role !== 'Admin' && t.toFacilityId !== user?.facility_id) {
      throw new BadRequestException('Only the destination facility can decline this transfer');
    }
  const updated = await (this.prisma as any).patientTransfer.update({
      where: { id: transferId },
      data: { status: 'DECLINED', declinedAt: new Date(), notes: dto?.reason ?? t.notes },
    });
    return { message: 'Transfer declined', transfer: updated };
  }

  async cancelTransfer(transferId: string, dto: any, user: any) {
  const t = await (this.prisma as any).patientTransfer.findUnique({ where: { id: transferId } });
    if (!t) throw new NotFoundException('Transfer not found');
    if (t.status !== 'REQUESTED') throw new BadRequestException('Only pending transfers can be cancelled');
    if (user?.role !== 'Admin' && t.fromFacilityId !== user?.facility_id) {
      throw new BadRequestException('Only the origin facility can cancel this transfer');
    }
  const updated = await (this.prisma as any).patientTransfer.update({
      where: { id: transferId },
      data: { status: 'CANCELLED', cancelledAt: new Date(), notes: dto?.reason ?? t.notes },
    });
    return { message: 'Transfer cancelled', transfer: updated };
  }

  // Allow origin facility to reactivate the patient back to their facility when they return
  async activatePatientHere(transferId: string, user: any) {
    const t = await (this.prisma as any).patientTransfer.findUnique({ where: { id: transferId } });
    if (!t) throw new NotFoundException('Transfer not found');
    if (user?.role !== 'Admin' && t.fromFacilityId !== user?.facility_id) {
      throw new BadRequestException('Only the origin facility can activate the patient back');
    }
    // Update patient's facility back to origin (fromFacilityId)
    const updatedPatient = await this.prisma.patient.update({
      where: { id: t.patientId },
      data: { facility: { connect: { id: t.fromFacilityId } } },
    });
    return { message: 'Patient reactivated at your facility', patient: updatedPatient };
  }
}
