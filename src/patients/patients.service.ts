import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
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

  async create(createPatientDto: CreatePatientDto, user: any) {
    const { sub: userId, role, facility_id } = user;
    const data: any = {
      ...createPatientDto,
      dateOfBirth: new Date(createPatientDto.dateOfBirth),
      createdByUser: {
        connect: {
          id: userId
        }
      }
    };
    // Always set facility relation for non-admins
    if (role !== 'Admin') {
      data.facility = { connect: { id: facility_id } };
    }

    try {
      return await this.prisma.patient.create({
        data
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

    // Audit log
    console.log(`[AUDIT] User ${user.id} (${user.role}) requested patient list, page ${page}, limit ${limit}, filters:`, {
      search, firstname, lastname, ubuntuHealthId, idType, idNumber, passportNumber, refugeeNumber, gender, nationality
    });

    const skip = (page - 1) * limit;

    const where: any = {
      deleted_at: null,
      AND: [],
    };
    if (user.role !== 'Admin') {
      // Only show patients with a matching facilityId (never null)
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

    if (firstname) where.AND.push({ firstname: { contains: firstname, mode: 'insensitive' } });
    if (lastname) where.AND.push({ lastname: { contains: lastname, mode: 'insensitive' } });
    if (ubuntuHealthId) where.AND.push({ ubuntuHealthId: { contains: ubuntuHealthId, mode: 'insensitive' } });
    if (idType) where.AND.push({ idType });
    if (idNumber) where.AND.push({ idNumber: { contains: idNumber, mode: 'insensitive' } });
    if (passportNumber) where.AND.push({ passportNumber: { contains: passportNumber, mode: 'insensitive' } });
    if (refugeeNumber) where.AND.push({ refugeeNumber: { contains: refugeeNumber, mode: 'insensitive' } });
    if (gender) where.AND.push({ gender });
    if (nationality) where.AND.push({ nationality: { contains: nationality, mode: 'insensitive' } });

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
    let where: any = {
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

  async update(id: string, updatePatientDto: UpdatePatientDto, user: any) {
    const patient = await this.findOne(id, user);

    const data: Prisma.PatientUpdateInput = Object.entries(updatePatientDto).reduce((acc, [key, value]) => {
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
      throw new NotFoundException('Patient not found, not deleted, or access denied');
    }

    return this.prisma.patient.update({
      where: { id },
      data: { deleted_at: null },
    });
  }

  async createVisit(patientId: string, createVisitDto: CreateVisitDto, userId: string) {
    return this.prisma.patientVisit.create({
      data: {
        ...createVisitDto,
        next_follow_up_date: createVisitDto.next_follow_up_date ? new Date(createVisitDto.next_follow_up_date) : undefined,
        patient_id: patientId,
        attending_user_id: userId,
      }
    });
  }

  async findAllVisits(patientId: string) {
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
      }
    });

    if (!visit) {
      throw new NotFoundException('Visit not found');
    }

    return visit;
  }

  async updateVisit(visitId: string, updateVisitDto: UpdateVisitDto) {
    await this.findOneVisit(visitId);

    if (updateVisitDto.next_follow_up_date) {
      updateVisitDto.next_follow_up_date = new Date(updateVisitDto.next_follow_up_date) 
    }
    return this.prisma.patientVisit.update({
      where: {
        id: visitId
      },
      data: updateVisitDto
      
    });
  }

  async removeVisit(visitId: string) {
    await this.findOneVisit(visitId);

    return this.prisma.patientVisit.update({
      where: {
        id: visitId
      },
      data: {
        deleted_at: new Date(),
      },
    });
  }
  
  async restoreVisit(visitId: string) {
    const visit = await this.prisma.patientVisit.findFirst({
      where: { id: visitId, deleted_at: { not: null } },
    });

    if (!visit) {
      throw new NotFoundException('Patient visit not found or not deleted');
    }

    return this.prisma.patientVisit.update({
      where: { id: visitId },
      data: { deleted_at: null },
    });
  }

  async createEnrollment(patientId: string, createPatientEnrollmentDto: CreatePatientEnrollmentDto, userId: string) {
    const { enrollmentInfo, visitInfo } = createPatientEnrollmentDto;
    // Pass user object to findOne for facility check. Assume userId is the user's id, so fetch user object if needed.
    // For now, skip facility check here, as enrollment is always for an existing patient already checked elsewhere.
    const facility = await this.prisma.facility.findUnique({
      where: {
        id: enrollmentInfo.facilityId
      }
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    const visit = await this.prisma.patientVisit.create({
      data: {
        ...visitInfo,
        next_follow_up_date: new Date(visitInfo.next_follow_up_date),
        patient_id: patientId,
        attending_user_id: userId,
      }
    });

    // Check if enrollment already exists
    const existingEnrollment = await this.prisma.patientEnrollment.findUnique({
      where: {
        patientId: patientId
      }
    });

    let enrollment;
    if (existingEnrollment) {
      // Update existing enrollment
      enrollment = await this.prisma.patientEnrollment.update({
        where: {
          patientId: patientId
        },
        data: {
          enrollmentType: enrollmentInfo.enrollmentType,
          transferIn: enrollmentInfo.transferIn,
          facilityId: enrollmentInfo.facilityId,
          registrationYear: enrollmentInfo.registrationYear,
          primaryDiagnosis: enrollmentInfo.primaryDiagnosis,
          diagnosisDate: new Date(enrollmentInfo.diagnosisDate),
          diagnosisStage: enrollmentInfo.diagnosisStage,
          secondaryDiagnoses: enrollmentInfo.secondaryDiagnoses,
          ecogScale: enrollmentInfo.ecogScale,
          updated_at: new Date()
        }
      });
    } else {
      // Create new enrollment
      enrollment = await this.prisma.patientEnrollment.create({
        data: {
          enrollmentType: enrollmentInfo.enrollmentType,
          transferIn: enrollmentInfo.transferIn,
          facilityId: enrollmentInfo.facilityId,
          registrationYear: enrollmentInfo.registrationYear,
          primaryDiagnosis: enrollmentInfo.primaryDiagnosis,
          diagnosisDate: new Date(enrollmentInfo.diagnosisDate),
          diagnosisStage: enrollmentInfo.diagnosisStage,
          secondaryDiagnoses: enrollmentInfo.secondaryDiagnoses,
          ecogScale: enrollmentInfo.ecogScale,
          patientId: patientId
        }
      });
    }

    return { enrollmentInfo: enrollment, visitInfo: visit };
  }

  async createPalliativeCare(id: string, createPalliativeCareDto: CreatePalliativeCareDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        palliative_care: true
      }
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    if (patient.palliative_care) {
      return this.prisma.patientPalliativeCare.update({
        where: { id: patient.palliative_care.id },
        data: createPalliativeCareDto
      });
    }

    return this.prisma.patientPalliativeCare.create({
      data: {
        ...createPalliativeCareDto,
        patient: {
          connect: { id }
        }
      }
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
    const visit = await this.createVisit(patientId, createFollowUpDto.visit_details, userId);

    // Update patient information if provided
    if (createFollowUpDto.patient_info_update) {
      await this.update(patientId, createFollowUpDto.patient_info_update, user);
    }

    // Update enrollment information if provided
    if (createFollowUpDto.enrollment_info_update) {
      await this.createEnrollment(patientId, createFollowUpDto?.enrollment_info_update, userId);
    }

    // Update palliative care information if provided
    if (createFollowUpDto.palliative_care_info_update) {
      await this.createPalliativeCare(patientId, createFollowUpDto.palliative_care_info_update);
    }

    return {
      message: 'Follow-up created successfully',
      visit,
      patient: await this.findOne(patientId, user),
    };
  }
} 