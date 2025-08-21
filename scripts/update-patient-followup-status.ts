import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updatePatientFollowUpStatus() {
  const now = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(now.getMonth() - 6);

  // 1. Patients WITHOUT outcome: update status based on latest next_follow_up_date
  const patients = await prisma.patient.findMany({
    where: {
      outcome: null,
      deleted_at: null,
    },
    select: {
      id: true,
      status: true,
      visits: {
        where: { deleted_at: null },
        orderBy: { next_follow_up_date: 'desc' },
        take: 1,
        select: { next_follow_up_date: true },
      },
    },
  });

  let lateCount = 0;
  let lostCount = 0;
  let outcomeLostCount = 0;

  for (const patient of patients) {
    const latestVisit = patient.visits[0];
    if (!latestVisit || !latestVisit.next_follow_up_date) continue;

    const nextFollowUp = new Date(latestVisit.next_follow_up_date);

    if (nextFollowUp < now && nextFollowUp >= sixMonthsAgo && patient.status !== 'late to follow up') {
      await prisma.patient.update({
        where: { id: patient.id },
        data: { status: 'late to follow up' },
      });
      lateCount++;
    } else if (nextFollowUp < sixMonthsAgo && patient.status !== 'lost to follow up') {
      await prisma.patient.update({
        where: { id: patient.id },
        data: { status: 'lost to follow up' },
      });
      lostCount++;
    }
  }

  // 2. Patients WITH outcome "Lost to Followup" or "dead": set status to "lost to follow up"
  const outcomePatients = await prisma.patient.updateMany({
    where: {
      outcome: { in: ['Lost to Followup', 'dead'] },
      status: { not: 'lost to follow up' },
      deleted_at: null,
    },
    data: {
      status: 'lost to follow up',
    },
  });
  outcomeLostCount = outcomePatients.count;

  console.log(
    `Updated ${lateCount} patients to "late to follow up", ${lostCount} to "lost to follow up" by visit, and ${outcomeLostCount} to "lost to follow up" by outcome.`
  );
}

updatePatientFollowUpStatus()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
