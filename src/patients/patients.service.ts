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
import { Prisma, VisitType, VisitStatus } from '@prisma/client';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateVisitDto } from './dto/update-visit.dto';
import { CreatePatientEnrollmentDto } from './dto/create-patient-enrollment.dto';
import { CreatePalliativeCareDto } from './dto/create-palliative-care.dto';
import { CreateFollowUpDto } from './dto/create-follow-up.dto';

@Injectable()
export class PatientsService {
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
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid dateOfDeath value');
    }
    return date;
  }

  private withPalliativeVisitInfo(patient: any) {
    if (!patient) return patient;

    const visitInfo = (patient.visits ?? []).map((visit: any) => ({
      visit_type: visit.visit_type,
      next_follow_up_date: visit.next_follow_up_date,
      notes: visit.notes,
      visit_sequence_id: visit.visit_sequence_id,
    }));
    const { visits, ...rest } = patient;

    if (!rest.palliative_care) {
      return rest;
    }

    return {
      ...rest,
      palliative_care: {
        ...rest.palliative_care,
        visitInfo,
      },
    };
  }

  async findByFacility(
    facilityId: string,
    limit: number = 100,
    page: number = 1,
    user?: any,
  ) {
    // Authorization: allow if admin, same facility, or user's facility supervises the target facility
    let isSupervisorForTarget = false;
    if (user && user.role !== 'Admin' && user.facility_id !== facilityId) {
      const supervised = await this.prisma.facility.findFirst({
        where: { id: facilityId, supervisedByFacilityId: user.facility_id },
        select: { id: true },
      });
      if (!supervised) {
        throw new NotFoundException('Facility not found or access denied');
      }
      isSupervisorForTarget = true;
    }
    const skip = (page - 1) * limit;
    // Include patients whose primary facility is this facility OR whose current membership (isCurrent=true) is in this facility.
    // This ensures transferred-in patients appear even if their original facilityId wasn't updated yet.
    // Build base filters. For supervisors, include historical (any) memberships at the supervised facility.
    const membershipClause = isSupervisorForTarget
      ? { memberships: { some: { facilityId } } } // any historical membership
      : { memberships: { some: { facilityId, isCurrent: true } } }; // non-supervisors see only current memberships
    const where: any = {
      deleted_at: null,
      OR: [
        { facilityId },
        membershipClause,
      ],
    };
    // Fetch patients first then derive total after distinct filtering to avoid duplicate rows when both conditions match.
    const rawPatients = await (this.prisma as any).patient.findMany({
      where,
      orderBy: { created_at: 'desc' },
      include: {
        enrollment: { include: { facility: true } },
        deathInfo: true,
        painSeverity: true,
        palliative_care: true,
        memberships: {
          include: { facility: true },
          orderBy: { start_at: 'desc' },
        },
      },
    });
    // Debug: log counts for troubleshooting supervised facility empty list
    try {
      this.logger.debug(
        `findByFacility facilityId=${facilityId} rawPatients=${rawPatients.length}`,
      );
    } catch {}
    // De-duplicate by id
    const dedupMap = new Map<string, any>();
    for (const p of rawPatients) {
      if (!dedupMap.has(p.id)) dedupMap.set(p.id, p);
    }
    const allPatients = Array.from(dedupMap.values());
    const total = allPatients.length;
    // Apply pagination AFTER de-duplication for correctness
    const patients = allPatients.slice(skip, skip + Number(limit));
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
  private readonly logger = new Logger(PatientsService.name);
  constructor(private prisma: PrismaService) {}

  // Ensure only the patient's current facility (or Admin) can modify their data
  private async assertCanEditCurrentFacility(patientId: string, user: any) {
    if (user?.role === 'Admin') return; // Admin bypass
    const patient = await this.findOne(patientId, user); // also verifies membership-based visibility
    if (patient.facilityId !== user?.facility_id) {
      throw new BadRequestException(
        'You can view but not update this patient from your facility',
      );
    }
  }

  async create(createPatientDto: CreatePatientDto, user: any) {
    const { sub: userId, role, facility_id } = user;
    const { deathInfo, enrollmentDate, ...patientPayload } =
      createPatientDto as any;
    const data: any = {
      ...patientPayload,
      dateOfBirth: new Date(patientPayload.dateOfBirth),
      createdByUser: { connect: { id: userId } },
    };
    if (deathInfo?.dateOfDeath) {
      const parsedDate = this.parseDeathDate(deathInfo.dateOfDeath);
      if (parsedDate) data.dateOfDeath = parsedDate.toISOString();
    }
    if (deathInfo?.placeOfDeath) {
      const parsedPlace = this.normalizePlaceOfDeath(deathInfo.placeOfDeath);
      if (parsedPlace) data.placeOfDeath = parsedPlace.placeOfDeath;
    }
    if (role && role !== 'Admin' && facility_id) {
      data.facility = { connect: { id: facility_id } };
    }

    try {
      const created = await this.prisma.patient.create({ data });
      if (deathInfo?.dateOfDeath && deathInfo?.placeOfDeath) {
        const parsedDate = this.parseDeathDate(deathInfo.dateOfDeath);
        const parsedPlace = this.normalizePlaceOfDeath(deathInfo.placeOfDeath);
        if (parsedDate && parsedPlace) {
          await (this.prisma as any).patientDeath.create({
            data: {
              patientId: created.id,
              dateOfDeath: parsedDate,
              placeOfDeath: parsedPlace.placeOfDeath,
              otherLocation: deathInfo.otherLocation ?? parsedPlace.otherLocation ?? null,
              causeOfDeath: deathInfo.causeOfDeath ?? null,
              recordedById: userId ?? null,
            },
          });
        }
      }
      if (created.facilityId) {
        await (this.prisma as any).patientFacilityMembership.create({
          data: {
            patientId: created.id,
            facilityId: created.facilityId,
            isCurrent: true,
            start_at: new Date(),
          },
        });
      }
      return created;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          const field = (error.meta as any)?.target?.[0];
          let message = 'A record with this value already exists.';
          if (field === 'ubuntuHealthId')
            message = 'A patient with this Ubuntu Health ID already exists.';
          else if (field === 'idNumber')
            message = 'A patient with this ID number already exists.';
          else if (field === 'passportNumber')
            message = 'A patient with this passport number already exists.';
          else if (field === 'refugeeNumber')
            message = 'A patient with this refugee number already exists.';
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

    const auditUserRole = user?.role ?? 'UnknownRole';
    const skip = (page - 1) * limit;
    const where: any = { deleted_at: null, AND: [] };
    if (auditUserRole !== 'Admin' && user?.facility_id) {
      // Restrict strictly to user's facility patients (primary) or current memberships at user's facility.
      // Additionally, allow patients with an accepted transfer into user's facility who are currently admitted (IPD without discharge).
      where.AND.push({
        OR: [
          { facilityId: user.facility_id },
          {
            memberships: {
              some: { facilityId: user.facility_id, isCurrent: true },
            },
          },
          {
            AND: [
              {
                PatientTransfer: {
                  some: { toFacilityId: user.facility_id, status: 'ACCEPTED' },
                },
              },
              {
                visits: {
                  some: { visit_type: 'IPD', discharge_datetime: null },
                },
              },
            ],
          },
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
        enrollment: { include: { facility: true } },
        deathInfo: true,
        painSeverity: true,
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
    const where: any = { id, deleted_at: null, AND: [] };
    if (user.role !== 'Admin') {
      where.AND.push({
        OR: [
          { facilityId: user.facility_id },
          {
            memberships: {
              some: { facilityId: user.facility_id, isCurrent: true },
            },
          },
          // Supervisory read: patient's facility is supervised by user's facility
          { facility: { supervisedByFacilityId: user.facility_id } },
          // Or patient has any (historical or current) membership in a facility supervised by user's facility
          {
            memberships: {
              some: {
                facility: { supervisedByFacilityId: user.facility_id },
              },
            },
          },
          {
            AND: [
              {
                PatientTransfer: {
                  some: { toFacilityId: user.facility_id, status: 'ACCEPTED' },
                },
              },
              {
                visits: {
                  some: { visit_type: 'IPD', discharge_datetime: null },
                },
              },
            ],
          },
        ],
      });
    }
    const patient = await (this.prisma as any).patient.findFirst({
      where,
      include: {
        enrollment: true,
        deathInfo: true,
        painSeverity: true,
        palliative_care: true,
        visits: {
          where: { deleted_at: null },
          orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
          select: {
            visit_type: true,
            next_follow_up_date: true,
            notes: true,
            visit_sequence_id: true,
          },
        },
        memberships: {
          include: { facility: true },
          orderBy: { start_at: 'desc' },
        },
      },
    });
    if (!patient)
      throw new NotFoundException('Patient not found or access denied');
    return this.withPalliativeVisitInfo(patient);
  }

  async findOneReadable(id: string, user: any) {
    try {
      return await this.findOne(id, user);
    } catch (e) {
      if (user?.role === 'Admin') throw e;
      const patient = await this.prisma.patient.findFirst({
        where: { id, deleted_at: null },
      });
      if (!patient) throw e;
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
      // Read-only fallback: user is involved in a transfer chain; return full related data
      return this.prisma.patient.findFirst({
        where: { id, deleted_at: null },
        include: {
          enrollment: { include: { facility: true } },
          deathInfo: true,
          painSeverity: true,
          palliative_care: true,
          visits: {
            where: { deleted_at: null },
            orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
            select: {
              visit_type: true,
              next_follow_up_date: true,
              notes: true,
              visit_sequence_id: true,
            },
          },
          memberships: { include: { facility: true }, orderBy: { start_at: 'desc' } },
        },
      }).then((patient) => this.withPalliativeVisitInfo(patient));
    }
  }

  async remove(id: string, user: any) {
    await this.findOne(id, user);
    return this.prisma.patient.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }

  async restore(id: string, user: any) {
    const patient = await this.prisma.patient.findFirst({
      where: { id, deleted_at: { not: null }, facilityId: user.facility_id },
    });
    if (!patient)
      throw new NotFoundException(
        'Patient not found, not deleted, or access denied',
      );
    return this.prisma.patient.update({
      where: { id },
      data: { deleted_at: null },
    });
  }


  /**
   * INTERNAL: Calculates the correct care episode (sequence) for a new visit
   * Logic: Increments if transitioning from IPD back to OPD.
   */
  private async determineCareEpisode(
    patientId: string,
    newVisitType: VisitType,
  ): Promise<number> {
    const lastRealizedVisit = await this.prisma.patientVisit.findFirst({
      where: {
        patient_id: patientId,
        status: VisitStatus.COMPLETED,
        deleted_at: null,
      },
      orderBy: { visit_date: 'desc' },
    });

    const maxSequence = await this.prisma.patientVisit.aggregate({
      where: { patient_id: patientId, deleted_at: null },
      _max: { visit_sequence_id: true },
    });

    let currentSequence = maxSequence._max.visit_sequence_id || 1;

    // RULE: Transitioning from IPD to OPD starts a new Care Episode
    if (
      newVisitType === VisitType.OPD &&
      lastRealizedVisit?.visit_type === VisitType.IPD
    ) {
      currentSequence += 1;
    }

    return currentSequence;
  }

  async findAllVisits(patientId: string, user: any) {
    await this.findOne(patientId, user);
    return this.prisma.patientVisit.findMany({
      where: { patient_id: patientId, deleted_at: null },
      orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
    });
  }

  async findOneVisit(visitId: string, user: any) {
    const visit = await this.prisma.patientVisit.findFirst({
      where: { id: visitId, deleted_at: null },
    });
    if (!visit) throw new NotFoundException('Visit not found');
    await this.findOne(visit.patient_id, user);
    return visit;
  }

  async createVisit(
    patientId: string,
    dto: CreateVisitDto,
    userId: string,
    user: any,
  ) {
    await this.assertCanEditCurrentFacility(patientId, user);

    // Validate visit_date is not in the past
    if (dto.visit_date) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (new Date(dto.visit_date) < today) {
        throw new BadRequestException(
          'Scheduled visit date cannot be in the past',
        );
      }
    }

    const sequenceId =
      dto.visit_sequence_id ||
      (await this.determineCareEpisode(patientId, dto.visit_type));

    return this.prisma.patientVisit.create({
      data: {
        ...dto,
        visit_date: dto.visit_date ? new Date(dto.visit_date) : new Date(),
        next_follow_up_date: dto.next_follow_up_date
          ? new Date(dto.next_follow_up_date)
          : null,
        patient_id: patientId,
        attending_user_id: userId,
        visit_sequence_id: sequenceId,
        status: dto.status || VisitStatus.SCHEDULED,
      },
    });
  }

  /**
   * The core Visit Lifecycle Engine: Handles check-ins, completions, and auto-scheduling
   */
  async updateVisit(visitId: string, dto: UpdateVisitDto, user: any) {
    const existing = await this.prisma.patientVisit.findUnique({
      where: { id: visitId },
    });

    if (!existing || existing.deleted_at)
      throw new NotFoundException('Visit not found');
    await this.assertCanEditCurrentFacility(existing.patient_id, user);

    // Mandatory Summary on Completion
    if (
      dto.status === VisitStatus.COMPLETED &&
      !dto.visit_summary &&
      !existing.visit_summary
    ) {
      throw new BadRequestException(
        'You must provide a visit summary describing what happened before completing the visit.',
      );
    }

    // Date Lock: Cannot complete a future visit
    if (dto.status === VisitStatus.COMPLETED) {
      const visitDate = dto.visit_date
        ? new Date(dto.visit_date)
        : new Date(existing.visit_date);
      const now = new Date();
      if (visitDate > now) {
        throw new BadRequestException(
          'Cannot complete a visit scheduled for the future. Please update the visit date to today if the encounter is happening now.',
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Update the current visit
      const updated = await tx.patientVisit.update({
        where: { id: visitId },
        data: {
          ...dto,
          next_follow_up_date: dto.next_follow_up_date
            ? new Date(dto.next_follow_up_date)
            : existing.next_follow_up_date,
          // PROTECT: Critical fields
          patient_id: existing.patient_id,
          visit_sequence_id: existing.visit_sequence_id,
        },
      });

      // 2. LIFECYCLE TRIGGER: REMOVED - Manual scheduling only
      return updated;
    });
  }

  async removeVisit(visitId: string, user: any) {
    const existing = await this.prisma.patientVisit.findFirst({
      where: { id: visitId, deleted_at: null },
    });
    if (!existing) throw new NotFoundException('Visit not found');
    await this.assertCanEditCurrentFacility(existing.patient_id, user);
    return this.prisma.patientVisit.update({
      where: { id: visitId },
      data: { deleted_at: new Date() },
    });
  }

  async restoreVisit(visitId: string, user: any) {
    const visit = await this.prisma.patientVisit.findFirst({
      where: { id: visitId, deleted_at: { not: null } },
    });
    if (!visit)
      throw new NotFoundException('Patient visit not found or not deleted');
    await this.assertCanEditCurrentFacility(visit.patient_id, user);
    return this.prisma.patientVisit.update({
      where: { id: visitId },
      data: { deleted_at: null },
    });
  }

  // Update patient with flat payload and handle facility membership rollover
  async update(id: string, updatePatientDto: UpdatePatientDto, user: any) {
    await this.assertCanEditCurrentFacility(id, user);
    const userId = user?.sub ?? user?.id;

    const rawPayload = updatePatientDto as any;

    const enrollmentInfoUpdate =
      rawPayload.enrollment_info_update ||
      (rawPayload.enrollment
        ? {
            enrollmentInfo: rawPayload.enrollment,
          }
        : undefined);

    let palliativeCareInfoUpdate =
      rawPayload.palliative_care_info_update || rawPayload.palliative_care;
    if (palliativeCareInfoUpdate?.visitInfo) {
      if (Array.isArray(palliativeCareInfoUpdate.visitInfo)) {
        palliativeCareInfoUpdate = {
          ...palliativeCareInfoUpdate,
          visitInfo: palliativeCareInfoUpdate.visitInfo[0],
        };
      }
    }

    let visitInfoUpdate = rawPayload.visit_info_update;
    if (!visitInfoUpdate && Array.isArray(rawPayload.visits)) {
      visitInfoUpdate = rawPayload.visits[0];
    }

    const membershipsPayload = Array.isArray(rawPayload.memberships)
      ? rawPayload.memberships
      : [];
    const currentMembership = membershipsPayload.find(
      (m: any) => m?.isCurrent && (m?.facilityId || m?.facility_id),
    );
    const membershipFacilityId =
      currentMembership?.facilityId || currentMembership?.facility_id;

    const existing = await this.prisma.patient.findFirst({
      where: { id, deleted_at: null },
      include: { deathInfo: true },
    });
    if (!existing) throw new NotFoundException('Patient not found');

    // Whitelist of updatable fields
    const allowedKeys: (keyof UpdatePatientDto | string)[] = [
      'firstname',
      'lastname',
      'ubuntuHealthId',
      'idType',
      'idNumber',
      'passportNumber',
      'applicationNumber',
      'refugeeNumber',
      'refugeeCamp',
      'dateOfBirth',
      'gender',
      'maritalStatus',
      'primaryPhoneNumber',
      'secondaryPhoneNumber',
      'emailAddress',
      'nationality',
      'province',
      'district',
      'sector',
      'cell',
      'village',
      'livingAddress',
      'settlementArea',
      'accessToElectricity',
      'latitude',
      'longitude',
      'modeOfTransport',
      'occupation',
      'occupationOther',
      'income',
      'familySize',
      'nextOfKinNames',
      'nextOfKinRelation',
      'nextOfKinPhoneNumber',
      'hivStatus',
      'age',
      'yearOfBirth',
      'admissionDate',
      'cancerDiagnosisId',
      'dobType',
      'enrollmentDate',
      'outcome',
      'referredFromFacilityId',
      'status',
      'dateOfDeath',
      'emrPatientId',
      'facilityId',
      'freeTextDiagnosis',
      'hospitalisedId',
      'otherPainMedicine',
      'painMedicine',
      'painScore',
      'placeOfDeath',
      'selectedFacilityType',
    ];

    const data: any = {};
    const keepEmptyAsNull = new Set<string>([
      'dateOfDeath',
      'placeOfDeath',
    ]);
    for (const key of allowedKeys) {
      if (Object.prototype.hasOwnProperty.call(updatePatientDto, key)) {
        const value = (updatePatientDto as any)[key];

        // Ignore omitted/undefined fields so partial updates do not wipe data.
        if (value === undefined) {
          continue;
        }

        // Ignore blank strings by default to avoid accidental destructive updates
        // from form payloads that submit empty values for untouched fields.
        if (typeof value === 'string' && value.trim() === '') {
          if (keepEmptyAsNull.has(String(key))) {
            (data as any)[key] = null;
          }
          continue;
        }

        (data as any)[key] = value;
      }
    }

    // Keep legacy fields synchronized when new deathInfo payload is used.
    if (
      Object.prototype.hasOwnProperty.call(rawPayload, 'deathInfo') &&
      rawPayload.deathInfo
    ) {
      if (Object.prototype.hasOwnProperty.call(rawPayload.deathInfo, 'dateOfDeath')) {
        const parsedDate = this.parseDeathDate(rawPayload.deathInfo.dateOfDeath);
        data.dateOfDeath = parsedDate ? parsedDate.toISOString() : null;
      }
      if (
        Object.prototype.hasOwnProperty.call(rawPayload.deathInfo, 'placeOfDeath')
      ) {
        const parsedPlace = this.normalizePlaceOfDeath(
          rawPayload.deathInfo.placeOfDeath,
        );
        data.placeOfDeath = parsedPlace?.placeOfDeath ?? null;
      }
    }
    if (
      Object.prototype.hasOwnProperty.call(rawPayload, 'deathInfo') &&
      !rawPayload.deathInfo
    ) {
      data.dateOfDeath = null;
      data.placeOfDeath = null;
    }

    // Keep identification fields coherent when ID type changes.
    if (Object.prototype.hasOwnProperty.call(data, 'idType')) {
      switch (data.idType) {
        case 'NationalId':
        case 'ForeignId':
          data.passportNumber = null;
          data.applicationNumber = null;
          data.refugeeNumber = null;
          data.refugeeCamp = null;
          break;
        case 'Passport':
          data.idNumber = null;
          data.applicationNumber = null;
          data.refugeeNumber = null;
          data.refugeeCamp = null;
          break;
        case 'ApplicationNumber':
          data.idNumber = null;
          data.passportNumber = null;
          data.refugeeNumber = null;
          data.refugeeCamp = null;
          break;
        case 'RefugeeId':
          data.idNumber = null;
          data.passportNumber = null;
          data.applicationNumber = null;
          break;
        case 'NoDocument':
          data.idNumber = null;
          data.passportNumber = null;
          data.applicationNumber = null;
          data.refugeeNumber = null;
          data.refugeeCamp = null;
          break;
      }
    }

    // Coercions
    const dateFields = ['dateOfBirth', 'admissionDate', 'enrollmentDate'] as const;
    for (const f of dateFields) {
      if (data[f]) data[f] = new Date(data[f]);
    }
    const numberFields = ['latitude', 'longitude', 'familySize', 'age', 'yearOfBirth'] as const;
    for (const f of numberFields) {
      if (data[f] !== undefined && data[f] !== null && data[f] !== '')
        data[f] = Number(data[f]);
    }

    const now = new Date();
    data.updated_at = now;
    if (
      membershipFacilityId &&
      !Object.prototype.hasOwnProperty.call(data, 'facilityId')
    ) {
      data.facilityId = membershipFacilityId;
    }

    // Handle facility change with membership rollover in a transaction
    const providedFacility = Object.prototype.hasOwnProperty.call(data, 'facilityId');
    const newFacilityId: string | null = providedFacility ? data.facilityId ?? null : (existing as any).facilityId;
    const facilityChanged = providedFacility && newFacilityId !== (existing as any).facilityId;
    const hasDeathInfoInput = Object.prototype.hasOwnProperty.call(
      rawPayload,
      'deathInfo',
    );
    const deathInfoInput = hasDeathInfoInput ? rawPayload.deathInfo : undefined;
    const hasLegacyDeathDateInput = Object.prototype.hasOwnProperty.call(
      updatePatientDto,
      'dateOfDeath',
    );
    const hasLegacyDeathPlaceInput = Object.prototype.hasOwnProperty.call(
      updatePatientDto,
      'placeOfDeath',
    );
    const shouldSyncDeathInfo =
      hasDeathInfoInput || hasLegacyDeathDateInput || hasLegacyDeathPlaceInput;

    await this.prisma.$transaction(async (tx) => {
      if (facilityChanged && newFacilityId) {
        // Validate destination facility
        const dest = await tx.facility.findUnique({ where: { id: newFacilityId } });
        if (!dest) throw new NotFoundException('Facility not found');
      }

      // Update patient record first (including facilityId when provided)
      let updated = await tx.patient.update({ where: { id }, data });

      if (facilityChanged) {
        // Ensure at least one membership exists to capture history
        const membershipCount = await (tx as any).patientFacilityMembership.count({ where: { patientId: id } });
        if (membershipCount === 0 && (existing as any).facilityId) {
          const startAt = (existing as any).enrollmentDate || (existing as any).created_at || now;
          await (tx as any).patientFacilityMembership.create({
            data: {
              patientId: id,
              facilityId: (existing as any).facilityId,
              start_at: startAt,
              isCurrent: true,
            },
          });
        }
        // Close any current memberships
        await (tx as any).patientFacilityMembership.updateMany({
          where: { patientId: id, isCurrent: true },
          data: { isCurrent: false, end_at: now },
        });
        // Create new current membership if assigning to a facility (non-null)
        if (newFacilityId) {
          await (tx as any).patientFacilityMembership.create({
            data: { patientId: id, facilityId: newFacilityId, start_at: now, isCurrent: true },
          });
        }
  // Re-read updated patient to reflect any triggers (non-null)
  updated = await (tx as any).patient.findUniqueOrThrow({ where: { id } });
      }

      if (shouldSyncDeathInfo) {
        const currentDeath = await (tx as any).patientDeath.findUnique({
          where: { patientId: id },
        });

        if (hasDeathInfoInput && !deathInfoInput) {
          if (currentDeath) {
            await (tx as any).patientDeath.delete({ where: { patientId: id } });
          }
          return updated;
        }

        let nextDate: Date | null = currentDeath?.dateOfDeath ?? null;
        let nextPlace:
          | { placeOfDeath: 'Home' | 'HealthFacility' | 'Other'; otherLocation?: string }
          | null = currentDeath
          ? {
              placeOfDeath: currentDeath.placeOfDeath,
              otherLocation: currentDeath.otherLocation ?? undefined,
            }
          : null;
        let nextCause: string | null = currentDeath?.causeOfDeath ?? null;

        if (
          hasDeathInfoInput &&
          deathInfoInput &&
          Object.prototype.hasOwnProperty.call(deathInfoInput, 'dateOfDeath')
        ) {
          nextDate = this.parseDeathDate(deathInfoInput.dateOfDeath);
        } else if (hasLegacyDeathDateInput) {
          nextDate = this.parseDeathDate((data as any).dateOfDeath ?? null);
        }

        if (
          hasDeathInfoInput &&
          deathInfoInput &&
          Object.prototype.hasOwnProperty.call(deathInfoInput, 'placeOfDeath')
        ) {
          nextPlace = this.normalizePlaceOfDeath(deathInfoInput.placeOfDeath);
        } else if (hasLegacyDeathPlaceInput) {
          nextPlace = this.normalizePlaceOfDeath((data as any).placeOfDeath ?? null);
        }

        if (
          hasDeathInfoInput &&
          deathInfoInput &&
          Object.prototype.hasOwnProperty.call(deathInfoInput, 'otherLocation') &&
          nextPlace
        ) {
          nextPlace.otherLocation = deathInfoInput.otherLocation ?? undefined;
        }

        if (
          hasDeathInfoInput &&
          deathInfoInput &&
          Object.prototype.hasOwnProperty.call(deathInfoInput, 'causeOfDeath')
        ) {
          nextCause = deathInfoInput.causeOfDeath ?? null;
        }

        if (!nextDate || !nextPlace) {
          if (currentDeath) {
            await (tx as any).patientDeath.delete({ where: { patientId: id } });
          }
        } else if (currentDeath) {
          await (tx as any).patientDeath.update({
            where: { patientId: id },
            data: {
              dateOfDeath: nextDate,
              placeOfDeath: nextPlace.placeOfDeath,
              otherLocation: nextPlace.otherLocation ?? null,
              causeOfDeath: nextCause,
              recordedById: userId ?? currentDeath.recordedById ?? null,
            },
          });
        } else {
          await (tx as any).patientDeath.create({
            data: {
              patientId: id,
              dateOfDeath: nextDate,
              placeOfDeath: nextPlace.placeOfDeath,
              otherLocation: nextPlace.otherLocation ?? null,
              causeOfDeath: nextCause,
              recordedById: userId ?? null,
            },
          });
        }
      }

      return updated;
    });

    // NOTE: Keep this call flow outside the transaction to reuse existing service methods
    // that include their own validation and authorization checks.
    if (enrollmentInfoUpdate) {
      if (!userId) {
        throw new BadRequestException('User context is required to update enrollment');
      }
      await this.createEnrollment(id, enrollmentInfoUpdate, userId, user);
    }

    if (palliativeCareInfoUpdate) {
      await this.createPalliativeCare(id, palliativeCareInfoUpdate, user, userId);
    }

    if (visitInfoUpdate) {
      const { visitId, ...visitUpdatePayload } = visitInfoUpdate as any;
      const hasVisitFields = Object.keys(visitUpdatePayload).some(
        (key) => visitUpdatePayload[key] !== undefined,
      );

      if (hasVisitFields) {
        if (visitId) {
          await this.updateVisit(visitId, visitUpdatePayload, user);
        } else {
          const latestVisit = await this.prisma.patientVisit.findFirst({
            where: { patient_id: id, deleted_at: null },
            orderBy: [{ visit_date: 'desc' }, { created_at: 'desc' }],
          });

          if (latestVisit) {
            await this.updateVisit(latestVisit.id, visitUpdatePayload, user);
          } else {
            if (!userId) {
              throw new BadRequestException(
                'User context is required to create a first visit',
              );
            }
            if (
              !visitUpdatePayload.visit_type ||
              visitUpdatePayload.visit_sequence_id === undefined
            ) {
              throw new BadRequestException(
                'visit_type and visit_sequence_id are required when no visit exists',
              );
            }

            await this.createVisit(id, visitUpdatePayload, userId, user);
          }
        }
      }
    }

    return this.findOne(id, user);
  }

  async createEnrollment(
    patientId: string,
    createPatientEnrollmentDto: CreatePatientEnrollmentDto,
    userId: string,
    user: any,
  ) {
    await this.assertCanEditCurrentFacility(patientId, user);
    const patientExists = await this.prisma.patient.findFirst({
      where: { id: patientId, deleted_at: null },
    });
    if (!patientExists) throw new NotFoundException('Patient not found');
    const { enrollmentInfo } = createPatientEnrollmentDto;
    const visitInfo = (createPatientEnrollmentDto as any)?.visitInfo;
    const resolvedPainSeverityId = await this.resolvePainSeverityId(
      enrollmentInfo?.painSeverityId,
      enrollmentInfo?.painSeverity,
    );
    try {
      CreatePatientEnrollmentDto.validateFacilityId(enrollmentInfo);
    } catch (err: any) {
      throw new BadRequestException(err.message);
    }

    const notRefFlag = !!enrollmentInfo?.notReferred;
    if (notRefFlag && !enrollmentInfo.facilityId)
      delete (enrollmentInfo as any).facilityId;
    if (enrollmentInfo?.facilityId) {
      const facility = await this.prisma.facility.findUnique({
        where: { id: enrollmentInfo.facilityId },
      });
      if (!facility) throw new NotFoundException('Facility not found');
    }

    const transferIn = !!enrollmentInfo.transferIn;
    const isSelfReferred = !!enrollmentInfo.isSelfReferred;
    const notReferred = !!enrollmentInfo.notReferred;
    const flagsSet = [transferIn, isSelfReferred, notReferred].filter(
      Boolean,
    ).length;
    if (flagsSet > 1)
      throw new ConflictException(
        'Only one of transferIn, isSelfReferred, or notReferred can be true',
      );

    const existingEnrollment = await this.prisma.patientEnrollment.findUnique({
      where: { patientId },
    });
    let enrollment;
    if (existingEnrollment) {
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
      if (enrollmentInfo.facilityId)
        updateData.facilityId = enrollmentInfo.facilityId;
      else if (notReferred) updateData.facilityId = null;
      enrollment = await this.prisma.patientEnrollment.update({
        where: { patientId },
        data: updateData,
      });
    } else {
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
      if (enrollmentInfo.facilityId)
        createData.facility = { connect: { id: enrollmentInfo.facilityId } };
      enrollment = await this.prisma.patientEnrollment.create({
        data: createData,
      });
    }
    const patientUpdateData: any = {};
    if (resolvedPainSeverityId !== undefined) {
      patientUpdateData.painSeverityId = resolvedPainSeverityId ?? null;
    }
    if (enrollmentInfo?.enrollmentDate) {
      patientUpdateData.enrollmentDate = new Date(
        enrollmentInfo.enrollmentDate,
      );
    }
    if (Object.keys(patientUpdateData).length > 0) {
      await this.prisma.patient.update({
        where: { id: patientId },
        data: patientUpdateData,
      });
    }
    let createdVisit: any = null;
    if (visitInfo) {
      // Ensure initial visit is COMPLETED by default during enrollment
      const visitPayload = {
        ...visitInfo,
        status: visitInfo.status || VisitStatus.COMPLETED,
      };
      createdVisit = await this.createVisit(
        patientId,
        visitPayload,
        userId,
        user,
      );
    }
    return { enrollmentInfo: enrollment, visitInfo: createdVisit };
  }

  async createPalliativeCare(
    id: string,
    createPalliativeCareDto: CreatePalliativeCareDto,
    user?: any,
    userId?: string,
  ) {
    if (user) await this.assertCanEditCurrentFacility(id, user);
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: { palliative_care: true },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const { safari_concept_scale, traditional_medicine, visitInfo, ...rest } =
      createPalliativeCareDto;
    const data: any = { ...rest };
    if (safari_concept_scale) data.safari_concept_scale = safari_concept_scale;
    if (traditional_medicine) data.traditional_medicine = traditional_medicine;

    let saved;
    if (patient.palliative_care) {
      saved = await this.prisma.patientPalliativeCare.update({
        where: { id: patient.palliative_care.id },
        data,
      });
    } else {
      saved = await this.prisma.patientPalliativeCare.create({
        data: { ...data, patient: { connect: { id } } },
      });
    }
    let visit: any = null;
    if (visitInfo) {
      const attendingUserId = userId ?? user?.sub;
      if (!attendingUserId) {
        throw new BadRequestException(
          'User context is required to create a patient visit',
        );
      }

      // Use consistent createVisit logic for palliative care initial visits
      const visitPayload = {
        ...visitInfo,
        status: visitInfo.status || VisitStatus.COMPLETED,
      };
      visit = await this.createVisit(id, visitPayload, attendingUserId, user);
    }

    try {
      await (this.prisma as any).patientPalliativeCareHistory.create({
        data: {
          patientId: id,
          snapshot: { ...saved },
          changed_by: user?.sub || user?.email || null,
        },
      });
    } catch (e) {
      this.logger.warn('Failed to save palliative care history snapshot');
    }
    return { ...saved, visit };
  }

  async getPalliativeCareHistory(patientId: string, user: any) {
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
    await this.findOne(patientId, user);
    const visit = await this.createVisit(
      patientId,
      createFollowUpDto.visit_details,
      userId,
      user,
    );
    if (createFollowUpDto.patient_info_update)
      await this.update(patientId, createFollowUpDto.patient_info_update, user);
    if (createFollowUpDto.enrollment_info_update)
      await this.createEnrollment(
        patientId,
        createFollowUpDto.enrollment_info_update,
        userId,
        user,
      );
    if (createFollowUpDto.palliative_care_info_update)
      await this.createPalliativeCare(
        patientId,
        createFollowUpDto.palliative_care_info_update,
        user,
        userId,
      );
    return {
      message: 'Follow-up created successfully',
      visit,
      patient: await this.findOne(patientId, user),
    };
  }

  // ====== Transfer Workflow ======
  async requestTransfer(patientId: string, dto: any, user: any) {
    this.logger.log(
      `[TRANSFER][REQUEST] user=${user?.sub ?? user?.id ?? 'unknown'} role=${user?.role ?? 'unknown'} facility=${user?.facility_id ?? 'none'} patientId=${patientId}`,
    );
    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, deleted_at: null },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    if (!patient.facilityId)
      throw new BadRequestException(
        'Patient has no assigned facility. Assign/enroll before initiating a transfer.',
      );
    if (user?.role !== 'Admin' && patient.facilityId !== user?.facility_id) {
      throw new BadRequestException(
        'You can only transfer patients from your facility',
      );
    }
    const toFacilityId: string = dto.toFacilityId;
    if (!toFacilityId)
      throw new BadRequestException('Destination facility is required');
    if (toFacilityId === patient.facilityId)
      throw new BadRequestException('Cannot transfer to the same facility');
    const toFacility = await this.prisma.facility.findUnique({
      where: { id: toFacilityId },
    });
    if (!toFacility)
      throw new NotFoundException('Destination facility not found');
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
    this.logger.log(
      `[TRANSFER][CREATED] id=${transfer?.id ?? 'unknown'} from=${patient.facilityId} to=${toFacilityId} urgency=${urgency}`,
    );
    return { message: 'Transfer requested', transfer };
  }

  async listIncomingTransfers(user: any, includeStatuses?: string) {
    if (!user?.facility_id && user?.role !== 'Admin')
      throw new BadRequestException('No facility assigned');
    let statuses: string[] | undefined = undefined;
    if (includeStatuses) {
      statuses = String(includeStatuses)
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter((s) =>
          ['REQUESTED', 'ACCEPTED', 'DECLINED', 'CANCELLED'].includes(s),
        );
      if (statuses.length === 0) statuses = ['REQUESTED'];
    }
    const baseWhere: any =
      user?.role === 'Admin' ? {} : { toFacilityId: user.facility_id };
    const where: any = {
      ...baseWhere,
      ...(statuses && statuses.length
        ? { status: { in: statuses } }
        : { status: 'REQUESTED' }),
    };
    const transfers = await (this.prisma as any).patientTransfer.findMany({
      where,
      orderBy: { requestedAt: 'desc' },
    });
    return { data: transfers };
  }

  async listOutgoingTransfers(user: any) {
    if (!user?.facility_id && user?.role !== 'Admin')
      throw new BadRequestException('No facility assigned');
    const where: any =
      user?.role === 'Admin' ? {} : { fromFacilityId: user.facility_id };
    const transfers = await (this.prisma as any).patientTransfer.findMany({
      where,
      orderBy: { requestedAt: 'desc' },
    });
    return { data: transfers };
  }

  async acceptTransfer(transferId: string, user: any) {
    const t = await (this.prisma as any).patientTransfer.findUnique({
      where: { id: transferId },
    });
    if (!t) throw new NotFoundException('Transfer not found');
    if (t.status !== 'REQUESTED')
      throw new BadRequestException('Only pending transfers can be accepted');
    if (user?.role !== 'Admin' && t.toFacilityId !== user?.facility_id)
      throw new BadRequestException(
        'Only the destination facility can accept this transfer',
      );
    const updatedTransfer = await (this.prisma as any).patientTransfer.update({
      where: { id: transferId },
      data: { status: 'ACCEPTED', acceptedAt: new Date() },
    });
    return { message: 'Transfer accepted', transfer: updatedTransfer };
  }

  async declineTransfer(transferId: string, dto: any, user: any) {
    const t = await (this.prisma as any).patientTransfer.findUnique({
      where: { id: transferId },
    });
    if (!t) throw new NotFoundException('Transfer not found');
    if (t.status !== 'REQUESTED')
      throw new BadRequestException('Only pending transfers can be declined');
    if (user?.role !== 'Admin' && t.toFacilityId !== user?.facility_id)
      throw new BadRequestException(
        'Only the destination facility can decline this transfer',
      );
    const updated = await (this.prisma as any).patientTransfer.update({
      where: { id: transferId },
      data: {
        status: 'DECLINED',
        declinedAt: new Date(),
        notes: dto?.reason ?? t.notes,
      },
    });
    return { message: 'Transfer declined', transfer: updated };
  }

  async cancelTransfer(transferId: string, dto: any, user: any) {
    const t = await (this.prisma as any).patientTransfer.findUnique({
      where: { id: transferId },
    });
    if (!t) throw new NotFoundException('Transfer not found');
    if (t.status !== 'REQUESTED')
      throw new BadRequestException('Only pending transfers can be cancelled');
    if (user?.role !== 'Admin' && t.fromFacilityId !== user?.facility_id)
      throw new BadRequestException(
        'Only the origin facility can cancel this transfer',
      );
    const updated = await (this.prisma as any).patientTransfer.update({
      where: { id: transferId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        notes: dto?.reason ?? t.notes,
      },
    });
    return { message: 'Transfer cancelled', transfer: updated };
  }

  async activatePatientHere(transferId: string, user: any) {
    const t = await (this.prisma as any).patientTransfer.findUnique({
      where: { id: transferId },
    });
    if (!t) throw new NotFoundException('Transfer not found');
    if (user?.role !== 'Admin' && t.fromFacilityId !== user?.facility_id)
      throw new BadRequestException(
        'Only the origin facility can activate the patient back',
      );
    const updatedPatient = await this.prisma.patient.update({
      where: { id: t.patientId },
      data: { facility: { connect: { id: t.fromFacilityId } } },
    });
    return {
      message: 'Patient reactivated at your facility',
      patient: updatedPatient,
    };
  }
}
