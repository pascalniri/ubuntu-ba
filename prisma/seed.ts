import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const facilities = [
    {
      name: 'Kigali Central Hospital',
      code: 'KCH001',
      type: 'Referral Hospital',
      province: 'Kigali',
    },
    {
      name: 'Butaro District Hospital',
      code: 'BDH002',
      type: 'District Hospital',
      province: 'Northern',
    },
    {
      name: 'Kibagabaga Hospital',
      code: 'KBH003',
      type: 'District Hospital',
      province: 'Kigali',
    },
    {
      name: 'Ruhengeri Referral Hospital',
      code: 'RRH004',
      type: 'Referral Hospital',
      province: 'Northern',
    },
    {
      name: 'Kibuye District Hospital',
      code: 'KDH005',
      type: 'District Hospital',
      province: 'Western',
    },
    {
      name: 'Gisenyi District Hospital',
      code: 'GDH006',
      type: 'District Hospital',
      province: 'Western',
    },
    {
      name: 'Nyamata District Hospital',
      code: 'NDH007',
      type: 'District Hospital',
      province: 'Eastern',
    },
    {
      name: 'Rwamagana Provincial Hospital',
      code: 'RPH008',
      type: 'Provincial Hospital',
      province: 'Eastern',
    },
    {
      name: 'Huye District Hospital',
      code: 'HDH009',
      type: 'District Hospital',
      province: 'Southern',
    },
    {
      name: 'Muhima Health Center',
      code: 'MHC010',
      type: 'Health Center',
      province: 'Kigali',
    },
  ];

  console.log('Deleting existing facilities...');
  await prisma.facility.deleteMany({});
  
  console.log('Start seeding facilities...');
  
  for (const facility of facilities) {
    const created = await prisma.facility.create({
      data: facility,
    });
    console.log(`Created facility with id: ${created.id}`);
  }

  console.log('Seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 