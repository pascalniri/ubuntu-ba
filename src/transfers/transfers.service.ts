import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { randomUUID } from 'crypto';

type CreatePayload = {
  toFacilityId: string;
  transferDate: string; // YYYY-MM-DD
  transferTime: string; // HH:mm
  notes?: string;
  reason?: string;
  urgencyLevel: 'ROUTINE' | 'URGENT' | 'EMERGENCY';
  contactPerson?: string;
  contactPhone?: string;
};

@Injectable()
export class TransfersService {
  constructor(private readonly prisma: PrismaService) {}

  async requestTransfer(currentUser: any, patientId: string, payload: any) {
    if (!currentUser?.facility_id)
      throw new ForbiddenException('User facility context required');
    const patient = await this.prisma.patient.findFirst({
      where: { id: patientId, deleted_at: null },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    // Basic validation
    const toFacilityId = String(payload.toFacilityId);
    if (!toFacilityId)
      throw new BadRequestException('toFacilityId is required');
    if (toFacilityId === currentUser.facility_id)
      throw new BadRequestException('Cannot transfer to the same facility');

    const toFacility = await this.prisma.facility.findFirst({
      where: { id: toFacilityId, deleted_at: null },
    });
    if (!toFacility)
      throw new BadRequestException('Destination facility not found');

    // Combine date/time into Date
    const iso = `${payload.transferDate}T${payload.transferTime || '00:00'}:00.000Z`;
    const transferAt = new Date(iso);
    if (isNaN(transferAt.getTime()))
      throw new BadRequestException('Invalid transferDate/transferTime');

    const whenIso = `${payload.transferDate}T${payload.transferTime || '00:00'}:00.000Z`;
    const created = await (this.prisma as any).patientTransfer.create({
      data: {
        id: randomUUID(),
        patientId,
        fromFacilityId: currentUser.facility_id,
        toFacilityId,
        // Map to requestedAt since schema doesn't have a dedicated transferDate field
        requestedAt: new Date(whenIso),
        notes: payload.notes || null,
        reason: payload.reason || null,
        urgency: payload.urgencyLevel || 'ROUTINE',
        contactPerson: payload.contactPerson || null,
        contactPhone: payload.contactPhone || null,
        created_by_user_id: currentUser?.id || null,
        // Prisma schema requires updated_at with no default
        updated_at: new Date(),
      },
    });
    const result = await (this.prisma as any).patientTransfer.findFirst({
      where: { id: created.id },
      include: {
        Patient: true,
        Facility_PatientTransfer_fromFacilityIdToFacility: true,
        Facility_PatientTransfer_toFacilityIdToFacility: true,
      },
    });
    return { data: this.#map(result) };
  }

  async listIncoming(
    currentUser: any,
    includeStatuses?: string[],
    page?: number,
    limit?: number,
    from?: string,
    to?: string,
    name?: string,
  ) {
    if (!currentUser?.facility_id)
      throw new ForbiddenException('User facility context required');
    const statuses = (
      includeStatuses && includeStatuses.length
        ? includeStatuses
        : ['REQUESTED', 'ACCEPTED']
    ).map((s) => s.toUpperCase());
    const where: any = {
      toFacilityId: currentUser.facility_id,
      status: { in: statuses as any },
    };
    if (from || to) {
      where.requestedAt = {};
      if (from) where.requestedAt.gte = new Date(from);
      if (to) where.requestedAt.lte = new Date(to);
    }
    if (name && name.trim()) {
      const q = name.trim();
      where.Patient = {
        OR: [
          { firstname: { contains: q, mode: 'insensitive' } },
          { lastname: { contains: q, mode: 'insensitive' } },
        ],
      };
    }

    const take = limit && limit > 0 ? limit : 10;
    const skip = page && page > 1 ? (page - 1) * take : 0;

    const [total, list] = await Promise.all([
      (this.prisma as any).patientTransfer.count({ where }),
      (this.prisma as any).patientTransfer.findMany({
        where,
        orderBy: { requestedAt: 'desc' },
        include: {
          Patient: true,
          Facility_PatientTransfer_fromFacilityIdToFacility: true,
          Facility_PatientTransfer_toFacilityIdToFacility: true,
        },
        skip,
        take,
      }),
    ]);

    return {
      data: list.map((t: any) => this.#map(t)),
      meta: {
        total,
        page: page || 1,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async listOutgoing(
    currentUser: any,
    includeStatuses?: string[],
    page?: number,
    limit?: number,
    from?: string,
    to?: string,
    name?: string,
  ) {
    if (!currentUser?.facility_id)
      throw new ForbiddenException('User facility context required');
    const where: any = { fromFacilityId: currentUser.facility_id };
    if (includeStatuses && includeStatuses.length) {
      where.status = { in: includeStatuses.map((s) => s.toUpperCase()) as any };
    }
    if (from || to) {
      where.requestedAt = {};
      if (from) where.requestedAt.gte = new Date(from);
      if (to) where.requestedAt.lte = new Date(to);
    }
    if (name && name.trim()) {
      const q = name.trim();
      where.Patient = {
        OR: [
          { firstname: { contains: q, mode: 'insensitive' } },
          { lastname: { contains: q, mode: 'insensitive' } },
        ],
      };
    }

    const take = limit && limit > 0 ? limit : 10;
    const skip = page && page > 1 ? (page - 1) * take : 0;

    const [total, list] = await Promise.all([
      (this.prisma as any).patientTransfer.count({ where }),
      (this.prisma as any).patientTransfer.findMany({
        where,
        orderBy: { requestedAt: 'desc' },
        include: {
          Patient: true,
          Facility_PatientTransfer_fromFacilityIdToFacility: true,
          Facility_PatientTransfer_toFacilityIdToFacility: true,
        },
        skip,
        take,
      }),
    ]);

    return {
      data: list.map((t: any) => this.#map(t)),
      meta: {
        total,
        page: page || 1,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async accept(currentUser: any, transferId: string) {
    const tr = await (this.prisma as any).patientTransfer.findFirst({
      where: { id: transferId },
    });
    if (!tr) throw new NotFoundException('Transfer not found');
    if (currentUser?.facility_id !== tr.toFacilityId)
      throw new ForbiddenException('Only destination facility can accept');
    if (tr.status !== 'REQUESTED')
      throw new BadRequestException('Only REQUESTED transfer can be accepted');
    const updated = await (this.prisma as any).patientTransfer.update({
      where: { id: tr.id },
      data: {
        status: 'ACCEPTED' as any,
        acceptedAt: new Date(),
        updated_at: new Date(),
      },
    });
    return { data: updated };
  }

  async admit(currentUser: any, transferId: string) {
    const tr = await (this.prisma as any).patientTransfer.findFirst({
      where: { id: transferId },
    });
    if (!tr) throw new NotFoundException('Transfer not found');
    // Only destination facility is allowed to admit
    if (currentUser?.facility_id !== tr.toFacilityId)
      throw new ForbiddenException('Only destination facility can admit');
    if (tr.status !== 'ACCEPTED')
      throw new BadRequestException('Only ACCEPTED transfer can be admitted');

    const now = new Date();
    // Ensure there's at least an origin membership row for historical tracking
    const membershipCount = await (this.prisma as any).patientFacilityMembership.count({ where: { patientId: tr.patientId } });
    if (membershipCount === 0) {
      const patient = await this.prisma.patient.findUnique({ where: { id: tr.patientId }, select: { facilityId: true, created_at: true, enrollmentDate: true } });
      const startAt = (patient as any)?.enrollmentDate || (patient as any)?.created_at || now;
      const originFacilityId = (patient as any)?.facilityId || tr.fromFacilityId;
      await (this.prisma as any).patientFacilityMembership.create({ data: { patientId: tr.patientId, facilityId: originFacilityId, start_at: startAt, isCurrent: true } });
    }
    // Roll memberships to destination
    await (this.prisma as any).patientFacilityMembership.updateMany({ where: { patientId: tr.patientId, isCurrent: true }, data: { isCurrent: false, end_at: now } });
    await (this.prisma as any).patientFacilityMembership.create({ data: { patientId: tr.patientId, facilityId: tr.toFacilityId, start_at: now, isCurrent: true } });
    // Switch patient's current facility
    await this.prisma.patient.update({ where: { id: tr.patientId }, data: { facilityId: tr.toFacilityId } });
    // Mark updated_at for transfer; status remains ACCEPTED
    const updated = await (this.prisma as any).patientTransfer.update({ where: { id: tr.id }, data: { updated_at: new Date() } });
    return { data: updated };
  }

  async decline(currentUser: any, transferId: string, reason?: string) {
    const tr = await (this.prisma as any).patientTransfer.findFirst({
      where: { id: transferId },
    });
    if (!tr) throw new NotFoundException('Transfer not found');
    if (currentUser?.facility_id !== tr.toFacilityId)
      throw new ForbiddenException('Only destination facility can decline');
    if (tr.status !== 'REQUESTED')
      throw new BadRequestException('Only REQUESTED transfer can be declined');
    const updated = await (this.prisma as any).patientTransfer.update({
      where: { id: tr.id },
      data: {
        status: 'DECLINED' as any,
        notes: reason || tr.notes,
        declinedAt: new Date(),
        updated_at: new Date(),
      },
    });
    return { data: updated };
  }

  async cancel(currentUser: any, transferId: string, reason?: string) {
    const tr = await (this.prisma as any).patientTransfer.findFirst({
      where: { id: transferId },
    });
    if (!tr) throw new NotFoundException('Transfer not found');
    if (currentUser?.facility_id !== tr.fromFacilityId)
      throw new ForbiddenException('Only origin facility can cancel');
    // Allow cancellation when REQUESTED, or ACCEPTED but not yet admitted
    if (tr.status !== 'REQUESTED' && tr.status !== 'ACCEPTED')
      throw new BadRequestException('Only REQUESTED or not-yet-admitted ACCEPTED transfers can be cancelled');
    if (tr.status === 'ACCEPTED') {
      // Infer admission: patient currently at destination facility and has a current membership there
      const patient = await this.prisma.patient.findUnique({ where: { id: tr.patientId }, select: { facilityId: true } });
      const atDestination = patient && (patient as any).facilityId === tr.toFacilityId;
      let hasCurrentMembershipAtDest = false;
      if (atDestination) {
        const currentMembership = await (this.prisma as any).patientFacilityMembership.findFirst({
          where: { patientId: tr.patientId, facilityId: tr.toFacilityId, isCurrent: true },
        });
        hasCurrentMembershipAtDest = !!currentMembership;
      }
      if (atDestination && hasCurrentMembershipAtDest) {
        throw new BadRequestException('Cannot cancel: patient has already been admitted to destination');
      }
    }
    const updated = await (this.prisma as any).patientTransfer.update({
      where: { id: tr.id },
      data: {
        status: 'CANCELLED' as any,
        notes: reason || tr.notes,
        cancelledAt: new Date(),
        updated_at: new Date(),
      },
    });
    return { data: updated };
  }

  async activateHere(currentUser: any, transferId: string) {
    // Deprecated: Only destination can admit; origin cannot admit again.
    // Enforce by delegating to admit(), which will forbid origin attempts.
    return this.admit(currentUser, transferId);
  }

  // Helper to normalize relation names for frontend expectations
  #map(t: any) {
    if (!t) return t;
    return {
      ...t,
      patient: t.Patient,
      fromFacility: t.Facility_PatientTransfer_fromFacilityIdToFacility,
      toFacility: t.Facility_PatientTransfer_toFacilityIdToFacility,
    };
  }
}
