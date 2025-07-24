import {
  PrismaClient,
  UserRole,
  Gender,
  IdType,
  MaritalStatus,
  SettlementArea,
  ElectricityAccess,
  HIVStatus,
  EnrollmentType,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Clear all tables (order matters due to foreign key constraints)
  await prisma.intervention.deleteMany({});
  await prisma.occupation.deleteMany({});
  await prisma.transportationMode.deleteMany({});
  await prisma.psychosocialSupportType.deleteMany({});
  await prisma.supportProvider.deleteMany({});
  await prisma.frequencies.deleteMany({});
  await prisma.diagnosisStage.deleteMany({});
  await prisma.terminalSymptom.deleteMany({});
  await prisma.symptom.deleteMany({});
  await prisma.traditionalMedicine.deleteMany({});
  await prisma.medicine.deleteMany({});
  await prisma.diagnosis.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.facility.deleteMany({});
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
    // Specialized Palliative Care Hospitals
    {
      name: 'Hospice St. Jean Paul II',
      code: 'HSJ010',
      type: 'Specialized Palliative Care Hospital',
      province: 'Kigali',
    },
  ];

  console.log('Start seeding facilities...');

  for (const facility of facilities) {
    try {
      const existingFacility = await prisma.facility.findUnique({
        where: { code: facility.code },
      });

      if (existingFacility) {
        console.log(
          `Skipping facility with code ${facility.code} as it already exists`,
        );
        continue;
      }

      const created = await prisma.facility.create({
        data: facility,
      });
      console.log(`Created facility with id: ${created.id}`);
    } catch (error) {
      console.error(`Error processing facility ${facility.code}:`, error);
    }
  }

  // Seed admin user
  console.log('Seeding admin user...');
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const adminUser = {
    email: 'admin@ubuntuhealth.org',
    first_name: 'System',
    last_name: 'Administrator',
    password: adminPassword,
    phone_number: '+250788123456',
    gender: Gender.Male,
    role: UserRole.Admin,
    is_active: true,
    is_superuser: true,
    facility_id: '', // Will be updated after getting a facility
  };

  try {
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminUser.email },
    });

    if (!existingAdmin) {
      // Get the first facility for admin
      const firstFacility = await prisma.facility.findFirst();
      if (firstFacility) {
        adminUser.facility_id = firstFacility.id;
        const createdAdmin = await prisma.user.create({
          data: adminUser,
        });
        console.log(`Created admin user with id: ${createdAdmin.id}`);
      } else {
        console.log('No facility found for admin user');
      }
    } else {
      console.log('Admin user already exists');
    }
  } catch (error) {
    console.error('Error creating admin user:', error);
  }

  // Patient and test/demo data is now seeded in seed-dev.ts only

  // Seed diagnoses
  console.log('Seeding diagnoses...');
  const diagnoses = [
    {
      code: 'A09',
      label: 'Infectious gastroenteritis and colitis, unspecified',
    },
    {
      code: 'J11.1',
      label:
        'Influenza due to unidentified influenza virus with other respiratory manifestations',
    },
    {
      code: 'J45.909',
      label: 'Unspecified asthma, uncomplicated',
    },
    {
      code: 'E11.9',
      label: 'Type 2 diabetes mellitus without complications',
    },
    {
      code: 'I10',
      label: 'Essential (primary) hypertension',
    },
    {
      code: 'B20',
      label: 'Human immunodeficiency virus [HIV] disease',
    },
    {
      code: 'O80',
      label: 'Normal delivery',
    },
    {
      code: 'A15.3',
      label:
        'Respiratory tuberculosis, confirmed bacteriologically and histologically',
    },
    {
      code: 'J06.9',
      label: 'Upper respiratory infection, unspecified',
    },
    {
      code: 'K29.70',
      label: 'Gastritis, unspecified, without bleeding',
    },
  ];

  for (const diagnosis of diagnoses) {
    try {
      const existingDiagnosis = await prisma.diagnosis.findUnique({
        where: { code: diagnosis.code },
      });

      if (existingDiagnosis) {
        console.log(
          `Skipping diagnosis with code ${diagnosis.code} as it already exists`,
        );
        continue;
      }

      const created = await prisma.diagnosis.create({
        data: diagnosis,
      });
      console.log(`Created diagnosis with id: ${created.id}`);
    } catch (error) {
      console.error(`Error processing diagnosis ${diagnosis.code}:`, error);
    }
  }

  // Seed medicines
  console.log('Seeding medicines...');
  const medicines = [
    { name: 'Amitriptyline' },
    { name: 'Oral Bisacodyl (Senna)' },
    { name: 'Oral Dexamethasone' },
    { name: 'Oral and Injectable Diphenhydramine' },
    { name: 'Paracetamol' },
    { name: 'Oral and Injectable Ibuprofen' },
  ];

  for (const medicine of medicines) {
    try {
      const existingMedicine = await prisma.medicine.findFirst({
        where: { name: medicine.name },
      });

      if (existingMedicine) {
        console.log(`Skipping medicine ${medicine.name} as it already exists`);
        continue;
      }

      const created = await prisma.medicine.create({
        data: medicine,
      });
      console.log(`Created medicine with id: ${created.id}`);
    } catch (error) {
      console.error(`Error processing medicine ${medicine.name}:`, error);
    }
  }

  // Seed traditional medicines
  console.log('Seeding traditional medicines...');
  const traditionalMedicines = [
    { name: 'African Ginger (Zingiber officinale)' },
    { name: 'African Wormwood (Artemisia afra)' },
    { name: 'Wild Dagga (Leonotis leonurus)' },
    { name: 'African Wild Yam (Dioscorea villosa)' },
    { name: 'African Wild Mint (Mentha longifolia)' },
    { name: 'African Wild Garlic (Tulbaghia violacea)' },
    { name: 'African Wild Sage (Salvia africana)' },
  ];

  for (const traditionalMedicine of traditionalMedicines) {
    try {
      const existingTraditionalMedicine =
        await prisma.traditionalMedicine.findFirst({
          where: { name: traditionalMedicine.name },
        });

      if (existingTraditionalMedicine) {
        console.log(
          `Skipping traditional medicine ${traditionalMedicine.name} as it already exists`,
        );
        continue;
      }

      const created = await prisma.traditionalMedicine.create({
        data: traditionalMedicine,
      });
      console.log(`Created traditional medicine with id: ${created.id}`);
    } catch (error) {
      console.error(
        `Error processing traditional medicine ${traditionalMedicine.name}:`,
        error,
      );
    }
  }

  // Seed symptoms
  console.log('Seeding symptoms...');
  const symptoms = [
    { name: 'Fever' },
    { name: 'Headache' },
    { name: 'Cough' },
    { name: 'Fatigue' },
    { name: 'Nausea' },
    { name: 'Vomiting' },
    { name: 'Diarrhea' },
    { name: 'Constipation' },
    { name: 'Abdominal pain' },
    { name: 'Back pain' },
  ];

  for (const symptom of symptoms) {
    try {
      const existingSymptom = await prisma.symptom.findFirst({
        where: { name: symptom.name },
      });

      if (existingSymptom) {
        console.log(`Skipping symptom ${symptom.name} as it already exists`);
        continue;
      }

      const created = await prisma.symptom.create({
        data: symptom,
      });
      console.log(`Created symptom with id: ${created.id}`);
    } catch (error) {
      console.error(`Error processing symptom ${symptom.name}:`, error);
    }
  }

  // Seed terminal symptoms
  console.log('Seeding terminal symptoms...');
  const terminalSymptoms = [
    { name: 'Severe pain' },
    { name: 'Severe headache' },
    { name: 'Severe cough' },
    { name: 'Severe fatigue' },
    { name: 'Severe nausea' },
    { name: 'Severe vomiting' },
    { name: 'Severe diarrhea' },
    { name: 'Severe constipation' },
    { name: 'Severe abdominal pain' },
    { name: 'Severe back pain' },
  ];

  for (const terminalSymptom of terminalSymptoms) {
    try {
      const existingTerminalSymptom = await prisma.terminalSymptom.findFirst({
        where: { name: terminalSymptom.name },
      });
      if (existingTerminalSymptom) {
        console.log(
          `Skipping terminal symptom ${terminalSymptom.name} as it already exists`,
        );
        continue;
      }

      const created = await prisma.terminalSymptom.create({
        data: terminalSymptom,
      });

      console.log(`Created terminal symptom with id: ${created.id}`);
    } catch (error) {
      console.error(
        `Error processing terminal symptom ${terminalSymptom.name}:`,
        error,
      );
    }
  }

  // Seed diagnosis stages
  console.log('Seeding diagnosis stages...');
  const diagnosisStages = [
    { name: 'Stage I' },
    { name: 'Stage II' },
    { name: 'Stage III' },
    { name: 'Stage IV' },
    { name: 'Stage V' },
  ];

  for (const diagnosisStage of diagnosisStages) {
    try {
      const existingDiagnosisStage = await prisma.diagnosisStage.findFirst({
        where: { name: diagnosisStage.name },
      });

      if (existingDiagnosisStage) {
        console.log(
          `Skipping diagnosis stage ${diagnosisStage.name} as it already exists`,
        );
        continue;
      }

      const created = await prisma.diagnosisStage.create({
        data: diagnosisStage,
      });

      console.log(`Created diagnosis stage with id: ${created.id}`);
    } catch (error) {
      console.error(
        `Error processing diagnosis stage ${diagnosisStage.name}:`,
        error,
      );
    }
  }

  // Seed frequencies
  console.log('Seeding frequencies...');
  const frequencies = [
    {
      code: 'ONCE_DAILY',
      name: 'Once Daily',
      description: 'Take once per day',
    },
    {
      code: 'TWICE_DAILY',
      name: 'Twice Daily',
      description: 'Take twice per day',
    },
    {
      code: 'THRICE_DAILY',
      name: 'Three Times Daily',
      description: 'Take three times per day',
    },
    {
      code: 'FOUR_TIMES_DAILY',
      name: 'Four Times Daily',
      description: 'Take four times per day',
    },
    {
      code: 'EVERY_4_HOURS',
      name: 'Every 4 Hours',
      description: 'Take every 4 hours',
    },
    {
      code: 'EVERY_6_HOURS',
      name: 'Every 6 Hours',
      description: 'Take every 6 hours',
    },
    {
      code: 'EVERY_8_HOURS',
      name: 'Every 8 Hours',
      description: 'Take every 8 hours',
    },
    {
      code: 'EVERY_12_HOURS',
      name: 'Every 12 Hours',
      description: 'Take every 12 hours',
    },
    {
      code: 'WEEKLY',
      name: 'Weekly',
      description: 'Take once per week',
    },
    {
      code: 'BIWEEKLY',
      name: 'Bi-weekly',
      description: 'Take every two weeks',
    },
    {
      code: 'MONTHLY',
      name: 'Monthly',
      description: 'Take once per month',
    },
    {
      code: 'AS_NEEDED',
      name: 'As Needed',
      description: 'Take when symptoms occur',
    },
  ];

  for (const frequency of frequencies) {
    try {
      const existingFrequency = await prisma.frequencies.findFirst({
        where: {
          OR: [{ code: frequency.code }, { name: frequency.name }],
        },
      });

      if (existingFrequency) {
        console.log(
          `Skipping frequency with code ${frequency.code} as it already exists`,
        );
        continue;
      }

      const created = await prisma.frequencies.create({
        data: frequency,
      });
      console.log(`Created frequency with id: ${created.id}`);
    } catch (error) {
      console.error(`Error processing frequency ${frequency.code}:`, error);
    }
  }

  // Seed support providers
  console.log('Seeding support providers...');
  const supportProviders = [
    { name: 'Family Member' },
    { name: 'Community Health Worker' },
    { name: 'Social Worker' },
    { name: 'Religious Leader' },
    { name: 'Traditional Healer' },
    { name: 'Neighbor' },
    { name: 'Friend' },
    { name: 'Other Healthcare Provider' },
    { name: 'NGO Representative' },
    { name: 'Government Official' },
  ];

  for (const provider of supportProviders) {
    try {
      const existingProvider = await prisma.supportProvider.findUnique({
        where: { name: provider.name },
      });

      if (existingProvider) {
        console.log(
          `Skipping support provider ${provider.name} as it already exists`,
        );
        continue;
      }

      const created = await prisma.supportProvider.create({
        data: provider,
      });
      console.log(`Created support provider with id: ${created.id}`);
    } catch (error) {
      console.error(
        `Error processing support provider ${provider.name}:`,
        error,
      );
    }
  }

  // Seed psychosocial support types
  console.log('Seeding psychosocial support types...');
  const psychosocialSupportTypes = [
    { name: 'Individual Counseling' },
    { name: 'Group Therapy' },
    { name: 'Family Therapy' },
    { name: 'Crisis Intervention' },
    { name: 'Grief Counseling' },
    { name: 'Stress Management' },
    { name: 'Coping Skills Training' },
    { name: 'Support Groups' },
    { name: 'Art Therapy' },
    { name: 'Music Therapy' },
    { name: 'Spiritual Counseling' },
    { name: 'Peer Support' },
    { name: 'Life Skills Training' },
    { name: 'Rehabilitation Counseling' },
    { name: 'Trauma-Informed Care' },
  ];

  for (const type of psychosocialSupportTypes) {
    try {
      const existingType = await prisma.psychosocialSupportType.findUnique({
        where: { name: type.name },
      });

      if (existingType) {
        console.log(
          `Skipping psychosocial support type ${type.name} as it already exists`,
        );
        continue;
      }

      const created = await prisma.psychosocialSupportType.create({
        data: type,
      });
      console.log(`Created psychosocial support type with id: ${created.id}`);
    } catch (error) {
      console.error(
        `Error processing psychosocial support type ${type.name}:`,
        error,
      );
    }
  }

  // Seed transportation modes
  const transportationModes = [
    'Ambulance',
    'Private Vehicle',
    'Public Transport',
    'Motorcycle',
    'Bicycle',
    'Walking',
    'Wheelchair',
    'Medical Transport Service',
    'Taxi',
    'Community Transport',
    'Air Ambulance',
    'Boat/Water Transport',
    'Animal Transport (e.g., donkey/horse)',
    'Mobile Clinic',
    'Emergency Response Vehicle',
  ];

  console.log('Seeding transportation modes...');

  for (const mode of transportationModes) {
    try {
      const existingMode = await prisma.transportationMode.findFirst({
        where: { name: mode },
      });

      if (!existingMode) {
        await prisma.transportationMode.create({
          data: { name: mode },
        });
        console.log(`Created transportation mode: ${mode}`);
      } else {
        console.log(`Transportation mode already exists: ${mode}`);
      }
    } catch (error) {
      console.error(`Error creating transportation mode ${mode}:`, error);
    }
  }

  // Seed occupations
  const occupations = [
    'Farmer',
    'Teacher',
    'Student',
    'Business Owner',
    'Shopkeeper',
    'Driver',
    'Construction Worker',
    'Factory Worker',
    'Household Worker',
    'Unemployed',
    'Retired',
    'Self-employed',
    'Government Employee',
    'Private Sector Employee',
    'Informal Sector Worker',
    'Street Vendor',
    'Artisan',
    'Fisherman',
    'Pastoralist',
    'Other',
  ];

  console.log('Seeding occupations...');

  for (const occupation of occupations) {
    try {
      const existingOccupation = await prisma.occupation.findFirst({
        where: { name: occupation },
      });

      if (!existingOccupation) {
        await prisma.occupation.create({
          data: { name: occupation },
        });
        console.log(`Created occupation: ${occupation}`);
      } else {
        console.log(`Occupation already exists: ${occupation}`);
      }
    } catch (error) {
      console.error(`Error creating occupation ${occupation}:`, error);
    }
  }

  const interventions = [
    // Physical Interventions
    {
      name: 'Pain Management',
      category: 'Physical',
      description:
        'Management of pain through medication and non-pharmacological methods',
    },
    {
      name: 'Symptom Control',
      category: 'Physical',
      description:
        'Control of symptoms like nausea, vomiting, breathlessness, and fatigue',
    },
    {
      name: 'Wound Care',
      category: 'Physical',
      description: 'Specialized care for pressure ulcers and other wounds',
    },
    {
      name: 'Mobility Support',
      category: 'Physical',
      description: 'Assistance with movement and physical comfort',
    },
    {
      name: 'Nutrition Support',
      category: 'Physical',
      description: 'Dietary management and nutritional support',
    },

    // Psychological Interventions
    {
      name: 'Counseling',
      category: 'Psychological',
      description: 'Individual and family counseling sessions',
    },
    {
      name: 'Grief Support',
      category: 'Psychological',
      description: 'Support for anticipatory grief and bereavement',
    },
    {
      name: 'Anxiety Management',
      category: 'Psychological',
      description: 'Techniques and support for managing anxiety',
    },
    {
      name: 'Depression Care',
      category: 'Psychological',
      description: 'Support and treatment for depression',
    },
    {
      name: 'Coping Strategies',
      category: 'Psychological',
      description: 'Development of personal coping mechanisms',
    },

    // Social Interventions
    {
      name: 'Family Support',
      category: 'Social',
      description: 'Support for family members and caregivers',
    },
    {
      name: 'Social Work Services',
      category: 'Social',
      description: 'Assistance with social and practical needs',
    },
    {
      name: 'Community Integration',
      category: 'Social',
      description: 'Maintaining social connections and community involvement',
    },
    {
      name: 'Financial Counseling',
      category: 'Social',
      description: 'Guidance on financial matters and resources',
    },
    {
      name: 'Legal Support',
      category: 'Social',
      description: 'Assistance with legal matters and advance care planning',
    },

    // Spiritual Interventions
    {
      name: 'Spiritual Counseling',
      category: 'Spiritual',
      description: 'Support for spiritual and existential concerns',
    },
    {
      name: 'Religious Support',
      category: 'Spiritual',
      description: 'Support for religious practices and beliefs',
    },
    {
      name: 'Meaning-Making',
      category: 'Spiritual',
      description: 'Support in finding meaning and purpose',
    },
    {
      name: 'Life Review',
      category: 'Spiritual',
      description: 'Assistance with life review and legacy work',
    },
    {
      name: 'Ritual Support',
      category: 'Spiritual',
      description: 'Support for cultural and religious rituals',
    },

    // Practical Interventions
    {
      name: 'Equipment Provision',
      category: 'Practical',
      description: 'Provision of necessary medical equipment and supplies',
    },
    {
      name: 'Home Modifications',
      category: 'Practical',
      description: 'Adaptations to living environment for comfort and safety',
    },
    {
      name: 'Transportation Support',
      category: 'Practical',
      description: 'Assistance with transportation to appointments',
    },
    {
      name: 'Respite Care',
      category: 'Practical',
      description: 'Temporary relief for caregivers',
    },
    {
      name: '24/7 Support',
      category: 'Practical',
      description: 'Round-the-clock availability of support services',
    },
  ];

  console.log('Seeding interventions...');
  for (const intervention of interventions) {
    const existingIntervention = await prisma.intervention.findFirst({
      where: {
        name: intervention.name,
        deleted_at: null,
      },
    });

    if (!existingIntervention) {
      await prisma.intervention.create({
        data: intervention,
      });
      console.log(`Created intervention: ${intervention.name}`);
    } else {
      console.log(`Intervention already exists: ${intervention.name}`);
    }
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
