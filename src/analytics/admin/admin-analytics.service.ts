import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(startOfMonth);
    prevMonthStart.setMonth(prevMonthStart.getMonth() - 1);
    const prevMonthEnd = new Date(startOfMonth);

    // Active patients: patients in palliative care
    const activePatients = await this.prisma.patientPalliativeCare.count({
      where: { deleted_at: null },
    });
    // Previous month active patients
    const prevActivePatients = await this.prisma.patientPalliativeCare.count({
      where: {
        deleted_at: null,
        created_at: { gte: prevMonthStart, lt: prevMonthEnd },
      },
    });
    const activePatientsChange = activePatients - prevActivePatients;

    // Pain management coverage: percent of palliative care patients with pain medicine
    const totalPalliative = await this.prisma.patientPalliativeCare.count({
      where: { deleted_at: null },
    });
    let painCoverage = 0;
    let painCoverageChange = 0;
    if (totalPalliative > 0) {
      const withPainMed = await this.prisma.patient.count({
        where: {
          palliative_care: { isNot: null },
          OR: [{ painMedicine: { not: null } }, { painSeverityId: { not: null } }],
          deleted_at: null,
        },
      });
      painCoverage = Math.round((withPainMed / totalPalliative) * 100);

      // Previous month
      const prevMonthStart = new Date(startOfMonth);
      prevMonthStart.setMonth(prevMonthStart.getMonth() - 1);
      const prevMonthEnd = new Date(startOfMonth);

      const prevTotalPalliative = await this.prisma.patientPalliativeCare.count(
        {
          where: {
            deleted_at: null,
            created_at: { gte: prevMonthStart, lt: prevMonthEnd },
          },
        },
      );
      let prevWithPainMed = 0;
      if (prevTotalPalliative > 0) {
        prevWithPainMed = await this.prisma.patient.count({
          where: {
            palliative_care: { isNot: null },
            OR: [{ painMedicine: { not: null } }, { painSeverityId: { not: null } }],
            deleted_at: null,
            created_at: { gte: prevMonthStart, lt: prevMonthEnd },
          },
        });
      }
      const prevCoverage =
        prevTotalPalliative > 0
          ? (prevWithPainMed / prevTotalPalliative) * 100
          : 0;
      painCoverageChange = Math.round(painCoverage - prevCoverage);
    }

    // Health facilities providing palliative care
    const healthFacilities = await this.prisma.facility.count({
      where: {
        deleted_at: null,
        patients: {
          some: {
            palliative_care: { isNot: null },
            deleted_at: null,
          },
        },
      },
    });
    // Previous month health facilities
    const prevHealthFacilities = await this.prisma.facility.count({
      where: {
        deleted_at: null,
        patients: {
          some: {
            palliative_care: { isNot: null },
            deleted_at: null,
            created_at: { gte: prevMonthStart, lt: prevMonthEnd },
          },
        },
      },
    });
    let healthFacilitiesChange: string;
    const facilitiesDiff = healthFacilities - prevHealthFacilities;
    if (facilitiesDiff === 0) {
      healthFacilitiesChange = 'Stable';
    } else if (facilitiesDiff > 0) {
      healthFacilitiesChange = `+${facilitiesDiff}`;
    } else {
      healthFacilitiesChange = `${facilitiesDiff}`;
    }

    // Average pain score across all patients
    const painScores = await this.prisma.patient.findMany({
      where: {
        OR: [{ painScore: { not: null } }, { painSeverityId: { not: null } }],
        deleted_at: null,
      },
      select: {
        painScore: true,
        created_at: true,
        painSeverity: { select: { min_value: true, max_value: true } },
      },
    });
    let avgPainScore = 0;
    let avgPainScoreChange = 0;
    if (painScores.length > 0) {
      const toScore = (p: {
        painScore: string | null;
        painSeverity: { min_value: number; max_value: number } | null;
      }) => {
        const parsed = Number.parseFloat(p.painScore || '');
        if (!Number.isNaN(parsed)) return parsed;
        if (p.painSeverity) {
          return (p.painSeverity.min_value + p.painSeverity.max_value) / 2;
        }
        return null;
      };

      const currentValues = painScores
        .map(toScore)
        .filter((v): v is number => v !== null);
      const sum = currentValues.reduce((acc, v) => acc + v, 0);
      avgPainScore =
        currentValues.length > 0
          ? Math.round((sum / currentValues.length) * 10) / 10
          : 0;

      // Previous month pain scores
      const prevMonthScores = painScores.filter(
        (p) => p.created_at >= prevMonthStart && p.created_at < prevMonthEnd,
      );
      if (prevMonthScores.length > 0) {
        const prevValues = prevMonthScores
          .map(toScore)
          .filter((v): v is number => v !== null);
        const prevSum = prevValues.reduce((acc, v) => acc + v, 0);
        const prevAvg =
          prevValues.length > 0
            ? Math.round((prevSum / prevValues.length) * 10) / 10
            : 0;
        avgPainScoreChange = Math.round((avgPainScore - prevAvg) * 10) / 10;
      }
    }

    return {
      activePatients,
      activePatientsChange,
      painManagementCoverage: painCoverage,
      painManagementCoverageChange: painCoverageChange,
      healthFacilities,
      healthFacilitiesChange,
      avgPainScore,
      avgPainScoreChange,
    };
  }
}
