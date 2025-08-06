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

  // Remove all existing facilities before seeding
  console.log('Deleting all existing facilities...');
  await prisma.facility.deleteMany({});

  const facilities = [
    // REFERRAL AND TEACHING HOSPITAL
    { name: 'CHUK', code: 'CHUK001', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Kigali', latitude: -1.955594, longitude: 30.06053 },
    { name: 'CENTRE HOSPITALIER UNIVERSITAIRE- CHUB', code: 'CHUB002', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Southern', latitude: -2.610738, longitude: 29.735594 },
    { name: 'KABGAYI EU', code: 'KEU006', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Southern', latitude: -2.103, longitude: 29.7515 },
    { name: 'RWANDA MILITARY HOSPITAL', code: 'RMH011', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Kigali', latitude: -1.97721, longitude: 30.16849 },
    { name: 'KIBUYE RH', code: 'KRH007', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Western', latitude: -2.06714, longitude: 29.34657 },
    { name: 'Kigali MENTAL HEALTH REFERRAL CENTRE', code: 'KMH008', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Kigali', latitude: -1.91937, longitude: 30.0 },
    { name: 'NGOMA RH', code: 'NGM009', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Eastern', latitude: -2.54397, longitude: 29.76866 },
    { name: 'RUHENGERI RH', code: 'RRH010', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Northern', latitude: -1.50594, longitude: 29.63671 },
    { name: 'HNP CARAES BUTARE', code: 'HNP003', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Southern', latitude: -2.59667, longitude: 29.73821 },
    { name: 'HUYE ISANGE REHABILITATION CENTER', code: 'HIRC004', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Southern', latitude: -2.5981241, longitude: 29.731145 },
    { name: 'INKURU NZIZA ORTHOPEDIC SPECIALIZED HOSPITAL LTD', code: 'INOH005', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Kigali', latitude: -1.944, longitude: 30.091 },
    // King Faisal Hospital is not in your current list, but if you add it:
    // { name: 'King Faisal Hospital', code: 'KFHXXX', type: 'REFERRAL AND TEACHING HOSPITAL', province: 'Kigali', latitude: -1.943611, longitude: 30.095 },

    // PROVINCIAL HOSPITALS
    { name: 'BUSHENGE PROVINCIAL HOSPITAL', code: 'BPH012', type: 'PROVINCIAL HOSPITAL', province: 'Western', latitude: -2.4450674, longitude: 28.9845587 },
    { name: 'KINIHIRA PROVINCIAL HOSPITAL', code: 'KPH013', type: 'PROVINCIAL HOSPITAL', province: 'Northern', latitude: -1.6667, longitude: 29.9510 },
    { name: 'RUHANGO PROVINCIAL HOSPITAL', code: 'RPH014', type: 'PROVINCIAL HOSPITAL', province: 'Southern', latitude: -2.2344, longitude: 29.9061 },
    { name: 'RWAMAGANA PROV HOSPITAL', code: 'RWPH015', type: 'PROVINCIAL HOSPITAL', province: 'Eastern', latitude: -1.95043, longitude: 30.433702 },

    // DISTRICT HOSPITALS
  { name: "KABGAYI DISTRICT HOSPITAL", code: "KBYDH", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -2.1036, longitude: 29.1036 },
  { name: "KABUTARE DISTRICT HOSPITAL", code: "KBUTH", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -2.6076, longitude: 29.7478 },
  { name: "KADUHA DISTRICT HOSPITAL", code: "KDHDH", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -2.3333, longitude: 29.5259 },
  { name: "KIBAGABAGA DISTRICT HOSPITAL", code: "KBH021", type: "DISTRICT HOSPITAL", province: "Kigali", latitude: -1.9306, longitude: 30.1119 },
  { name: "KIBIRIZI DISTRICT HOSPITAL(GISAGARA)", code: "KBDHG", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -2.6530, longitude: 29.7886 },
  { name: "KIBOGORA District Hospital", code: "KBGDH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -2.32665, longitude: 29.13409 },
  { name: "KIGEME DISTRICT HOSPITAL", code: "KIGDH", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -2.47927, longitude: 29.52591 },
  { name: "GATUNDA DISTRICT HOSPITAL", code: "GTNDH", type: "DISTRICT HOSPITAL", province: "Northern", latitude: -1.39564, longitude: 30.22516 },
  { name: "REMERA RUKOMA DH", code: "RMRDH", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -1.93477, longitude: 29.90818 },
  { name: "NYANZA DISTRICT HOSPITAL", code: "NZDH023", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -2.35292, longitude: 29.74978 },
  { name: "MUNINI DISTRICT HOSPITAL", code: "MNDH", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -2.72000, longitude: 29.54000 },
  { name: "MURUNDA DISTRICT HOSPITAL", code: "MRNDH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -1.90600, longitude: 29.37400 },
  { name: "KIRINDA DISTRICT HOSPITAL", code: "KRDH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -2.18544, longitude: 29.55910 },
  { name: "MIBIRIZI DISTRICT HOSPITAL", code: "MBDH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -2.56829, longitude: 28.95352 },
  { name: "KACYIRU HOSPITAL", code: "KCH024", type: "DISTRICT HOSPITAL", province: "Kigali", latitude: -1.9332, longitude: 30.0747 },
  { name: "GATONDE DISTRICT HOSPITAL", code: "GTDH020", type: "DISTRICT HOSPITAL", province: "Northern", latitude: -1.65865, longitude: 29.66503 },
  { name: "GISENYI DISTRICT HOSPITAL", code: "GSYDH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -1.7013, longitude: 29.2622 },
  { name: "RUTONGO DISTRICT HOSPITAL", code: "RTGDH", type: "DISTRICT HOSPITAL", province: "Northern", latitude: -1.7867, longitude: 30.0031 },
  { name: "ADEPR NYAMATA HOSPITAL", code: "ANH016", type: "DISTRICT HOSPITAL", province: "Eastern", latitude: -2.1379, longitude: 30.0913 },
  { name: "GAHINI DISTRICT HOSPITAL", code: "GHDH019", type: "DISTRICT HOSPITAL", province: "Eastern", latitude: -1.8413, longitude: 30.4834 },
  { name: "BYUMBA DISTRICT HOSPITAL", code: "BYDH018", type: "DISTRICT HOSPITAL", province: "Northern", latitude: -1.5763, longitude: 29.789 },
  { name: "GAKOMA DISTRICT HOSPITAL", code: "GAKDH", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -2.4419, longitude: 29.9349 },
  { name: "KIZIGURO District Hospital", code: "KZGDH", type: "DISTRICT HOSPITAL", province: "Eastern", latitude: -1.65, longitude: 30.25 },
  { name: "BUTARO DISTRICT HOSPITAL", code: "BDH017", type: "DISTRICT HOSPITAL", province: "Northern", latitude: -1.40978, longitude: 29.83990 },
  { name: "GIHUNDWE DISTRICT HOSPITAL", code: "GIHDH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -2.4835113, longitude: 28.9119079 },
  { name: "GITWE DISTRICT HOSPITAL", code: "GTWDH", type: "DISTRICT HOSPITAL", province: "Southern", latitude: -2.2473249, longitude: 29.6867196 },
  { name: "KABAYA DISTRICT HOSPITAL", code: "KYDH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -2.3263881, longitude: 29.1321172 },
  { name: "KIREHE District Hospital", code: "KIRDH", type: "DISTRICT HOSPITAL", province: "Eastern", latitude: -2.2677022, longitude: 30.6507068 },
  { name: "MASAKA DISTRICT HOSPITAL", code: "MSKDH", type: "DISTRICT HOSPITAL", province: "Kigali", latitude: -1.991667, longitude: 30.2119444 },
  { name: "MUGONERO DISTRICT HOSPITAL", code: "MUGDH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -2.1811817, longitude: 29.2927245 },
  { name: "MUHIMA HOSPITAL", code: "MHH022", type: "DISTRICT HOSPITAL", province: "Kigali", latitude: -1.9364783, longitude: 30.0566226 },
  { name: "MUHORORO DISTRICT HOSPITAL", code: "MHDRH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -1.9343619, longitude: 29.6227028 },
  { name: "NEMBA DISTRICT HOSPITAL", code: "NBDH", type: "DISTRICT HOSPITAL", province: "Northern", latitude: -1.6379, longitude: 29.7866 },
  { name: "NGARAMA DISTRICT HOSPITAL", code: "NGRDH", type: "DISTRICT HOSPITAL", province: "Eastern", latitude: -1.546549, longitude: 30.2429491 },
  { name: "NYAGATARE DISTRICT HOSPITAL", code: "NYGDH", type: "DISTRICT HOSPITAL", province: "Eastern", latitude: -1.2981076, longitude: 30.3263425 },
  { name: "NYARUGENGE DISTRICT HOSPITAL", code: "NYRDH", type: "DISTRICT HOSPITAL", province: "Kigali", latitude: -1.9817, longitude: 30.0435 },
  { name: "RULI DISTRICT HOSPITAL", code: "RLIDH", type: "DISTRICT HOSPITAL", province: "Northern", latitude: -1.8297139, longitude: 29.8494553 },
  { name: "RWINKWAVU DISTRICT HOSPITAL", code: "RWKDH", type: "DISTRICT HOSPITAL", province: "Eastern", latitude: -1.96407, longitude: 30.61407 },
  { name: "SHYIRA DISTRICT HOSPITAL", code: "SHYDH", type: "DISTRICT HOSPITAL", province: "Western", latitude: -1.68244, longitude: 29.62896 },

  // HEALTH CENTERS (Sample Selection)
  { name: 'MUHIMA HEALTH CENTER', code: 'MHC025', type: 'HEALTH CENTER', province: 'Kigali', latitude: -1.9575, longitude: 30.0685 },	
  { name: 'BIRYOGO HC', code: 'BYHC026', type: 'HEALTH CENTER', province: 'Kigali', latitude: -1.9568, longitude: 30.0732 },
  { name: 'BUGARAMA HC', code: 'BGHC027', type: 'HEALTH CENTER', province: 'Western', latitude: -1.7031, longitude: 29.2385 },
  { name: 'BUSHOKA HC', code: 'BSHC028', type: 'HEALTH CENTER', province: 'Northern', latitude: -1.5022, longitude:	29.7927 },
  { name: 'BYUMBA HEALTH CENTER', code: 'BYHC029', type: 'HEALTH CENTER', province: 'Northern', latitude: -1.5773, longitude:	29.8197 },

  // HEALTH POSTS (Sample Selection)
  { name: 'AKAGARAMA HEALTH POST', code: 'AKHP030', type: 'HEALTH POST', province: 'Eastern', latitude: -1.9470, longitude:	30.2265 },
  { name: 'BATIMA HEALTH POST', code: 'BTHP031', type: 'HEALTH POST', province: 'Eastern', latitude: -2.0767, longitude: 30.2269 },
  { name: 'GIKUNDAMVURA HEALTH POST', code: 'GKHP032', type: 'HEALTH POST', province: 'Western', latitude: -1.6464, longitude:	29.4167 },
  { name: 'KABUGA HEALTH POST', code: 'KBHP033', type: 'HEALTH POST', province: 'Kigali', latitude: -1.9370, longitude:	30.1041 },
  { name: 'NYAGATOMA HEALTH POST', code: 'NGHP034', type: 'HEALTH POST', province: 'Eastern', latitude: -2.0327, longitude: 30.1944 },


  // Specialized Palliative Care Hospitals
  {
    name: 'Hospice St. Jean Paul II', code: 'HSJ010',
    type: 'Specialized Palliative Care Hospital', province: 'Kigali', latitude: -1.9792, longitude: 30.2266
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
  const firstFacility = await prisma.facility.findFirst();
  const adminUser: any = {
    email: 'admin@ubuntuhealth.org',
    first_name: 'System',
    last_name: 'Administrator',
    password: adminPassword,
    phone_number: '+250788123456',
    gender: Gender.Male,
    role: UserRole.Admin,
    is_active: true,
    is_superuser: true,
  };
  if (firstFacility) {
    adminUser.facility = { connect: { id: firstFacility.id } };
  }

  try {
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminUser.email },
    });

    if (!existingAdmin) {
      if (firstFacility) {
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


  // Seed at least one patient
  console.log('Seeding at least one patient...');
  const firstFacilityForPatient = await prisma.facility.findFirst();
  const adminUserForPatient = await prisma.user.findFirst({ where: { is_superuser: true } });

  if (firstFacilityForPatient && adminUserForPatient) {
    const existingPatient = await prisma.patient.findFirst({
      where: { firstname: 'Test', lastname: 'Patient' },
    });
    if (!existingPatient) {
      const createdPatient = await prisma.patient.create({
        data: {
          firstname: 'Test',
          lastname: 'Patient',
          gender: Gender.Male,
          primaryPhoneNumber: '+250788000000',
          emailAddress: 'test.patient@example.com',
          facility: { connect: { id: firstFacilityForPatient.id } },
          createdByUser: { connect: { id: adminUserForPatient.id } },
        },
      });
      console.log(`Created patient with id: ${createdPatient.id}`);
    } else {
      console.log('Test patient already exists');
    }
  } else {
    console.log('No facility or admin user found for patient seeding');
  }

  // Seed diagnoses
  console.log('Seeding diagnoses...');
  const diagnoses = [
    {
      code: 'A96,98,99',
      label: 'Hemorrhagic fevers',
    },
    {
      code: 'A15-19',
      label: 'TB/the 13% of deaths (190,000) from M/XDR TB (100% of those)',
    },
    {
      code: 'A15-19',
      label: 'TB/the 80,000 with M/XDR TB on treatment who have not died (100% of those)',
    },
    {
      code: 'A15-19',
      label: 'TB/the 87% (1.3 million) who died from TB that was NOT MDR (90% of those)',
    },
    {
      code: 'B20-24',
      label: 'HIV disease / 100%',
    },
    {
      code: 'C00-97',
      label: 'Malignant neoplasms (except C91-95)',
    },
    {
      code: 'C00-97',
      label: 'Malignant neoplasms (except C91-95) Survivors',
    },
    {
      code: 'C91-95',
      label: 'Leukemia',
    },
    {
      code: 'F00-04',
      label: 'Dementia',
    },
    {
      code: 'G00-09',
      label: 'Inflammatory dz of CNS',
    },
    {
      code: 'G20-26; G30-32; G35-37; G40-41; G80-83',
      label: 'Extrapyramidal & mvt disorders; other degen dz of CNS; Demyelinating dz of CNS; Epilepsy; Cerebral palsy & other paralytic syndromes',
    },
    {
      code: 'I60-69',
      label: 'Cerebrovascular diseases',
    },
    {
      code: 'I05-09; I25; I42 & I50',
      label: 'Chronic rheumatic heart diseases; Cardiomyopathy & Heart failure',
    },
    {
      code: 'I25',
      label: 'Chronic ischemic heart disease',
    },
    {
      code: 'J40-47; J60-70; J80-84; J95-99',
      label: 'Chronic lower respiratory dz; lung dz due to external agents; interstitial lung dz; other dz of resp system',
    },
    {
      code: 'K70-77',
      label: 'Diseases of liver',
    },
    {
      code: 'N17-19',
      label: 'Renal failure',
    },
    {
      code: 'P07; P10-15',
      label: 'Low birth weight & prematurity; Birth trauma',
    },
    {
      code: 'Q00-99',
      label: 'Congenital malformations',
    },
    {
      code: 'S00-99; T00-98; V01-Y98',
      label: 'Injury, poisoning, external causes',
    },
    {
      code: 'I70',
      label: 'Atherosclerosis',
    },
    {
      code: 'M00-97',
      label: 'Musculoskeletal disorders',
    },
    {
      code: 'E40-46',
      label: 'Malnutrition',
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
    { name: 'Amitriptyline, oral' },
    { name: 'Bisacodyl (Senna), oral' },
    { name: 'Dexamethasone, oral and injectable' },
    { name: 'Diazepam, oral and injectable' },
    { name: 'Diphenhydramine (chlorpheniramine or dimenhydrinate) oral & injectable' },
    { name: 'Fluconazole, oral' },
    { name: 'Fluoxetine (sertraline and citalopram), oral' },
    { name: 'Furosemide, oral and injectable' },
    { name: 'Hyoscine butylbromide, oral and injectable' },
    { name: 'Haloperidol, oral and injectable' },
    { name: 'Ibuprofen (naproxen, diclofenac, or meloxicam), oral' },
    { name: 'Lactulose (sorbitol or polyethylene glycol), oral' },
    { name: 'Loperamide, oral' },
    { name: 'Metaclopramide, oral and injectable' },
    { name: 'Metronidazole, oral - to be crushed for topical use' },
    { name: 'Morphine, oral immediate release and injectable' },
    { name: 'Naloxone, injectable' },
    { name: 'Omeprazole oral' },
    { name: 'Ondansetron, oral and injectable' },
    { name: 'Oxygen' },
    { name: 'Paracetamol, oral' },
    { name: 'Petroleum jelly' },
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
    { name: 'Abdominal Pain' },
    { name: 'Anxiety' },
    { name: 'Back Pain' },
    { name: 'Breathlessness (Dyspnea)' },
    { name: 'Constipation' },
    { name: 'Cough' },
    { name: 'Fatigue' },
    { name: 'Fever' },
    { name: 'Headache' },
    { name: 'Loss of Appetite' },
    { name: 'Nausea' },
    { name: 'Restlessness / Delirium' },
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
    'Active Treatment Transport Service',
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

  // Seed pain severity scale
  console.log('Seeding pain severity levels...');
  const painSeverityOptions = [
    {
      code: 'PS-4',
      name: 'Severe Pain',
      min_value: 7,
      max_value: 10,
      description: 'Severe pain that significantly interferes with daily activities'
    },
    {
      code: 'PS-3',
      name: 'Moderate Pain',
      min_value: 4,
      max_value: 6,
      description: 'Moderate pain that may interfere with some activities'
    },
    {
      code: 'PS-2',
      name: 'Mild Pain',
      min_value: 1,
      max_value: 3,
      description: 'Mild pain that does not interfere with daily activities'
    },
    {
      code: 'PS-1',
      name: 'No Pain',
      min_value: 0,
      max_value: 0,
      description: 'No pain experienced'
    },
  ];

  for (const painOption of painSeverityOptions) {
    try {
      const existingPainOption = await prisma.painSeverity.findFirst({
        where: {
          code: painOption.code,
        },
      });

      if (!existingPainOption) {
        await prisma.painSeverity.create({
          data: painOption,
        });
        console.log(`Created pain severity option: ${painOption.code} - ${painOption.name}`);
      } else {
        console.log(`Pain severity option already exists: ${painOption.code}`);
      }
    } catch (error) {
      console.error(`Error creating pain severity option ${painOption.code}:`, error);
    }
    }

  // Seed interventions
  console.log('Seeding interventions...');
  const interventions = [
    // Active Treatments
    {
      name: 'Chemotherapy',
      category: 'Active Treatment',
      description: 'Cancer treatment using chemical substances to destroy cancer cells',
    },
    {
      name: 'Radiotherapy',
      category: 'Active Treatment',
      description: 'Cancer treatment using high-energy radiation to destroy cancer cells',
    },
    {
      name: 'Dialysis',
      category: 'Active Treatment',
      description: 'Treatment for kidney failure to remove waste and excess fluid from blood',
    },
    {
      name: 'Antiretroviral Therapy (ART)',
      category: 'Active Treatment',
      description: 'HIV treatment using combination of antiretroviral drugs',
    },
    {
      name: 'Surgery / Stents',
      category: 'Active Treatment',
      description: 'Surgical procedures and stent placement for various conditions',
    },
    {
      name: 'Anti-Tuberculosis Treatment',
      category: 'Active Treatment',
      description: 'Treatment for tuberculosis using combination of antibiotics',
    },
    {
      name: 'Hormonal Therapy',
      category: 'Active Treatment',
      description: 'Treatment using hormones for various medical conditions',
    },
    {
      name: 'Blood Transfusions',
      category: 'Active Treatment',
      description: 'Transfusion of blood or blood components',
    },
    {
      name: 'Diuretics & Cardiac Support',
      category: 'Active Treatment',
      description: 'Medications for heart conditions and fluid management',
    },
    {
      name: 'Oxygen Therapy',
      category: 'Active Treatment',
      description: 'Supplemental oxygen treatment for respiratory conditions',
    },

    // Non-pharmacological Interventions
    {
      name: 'Positioning and repositioning',
      category: 'Non-Pharmacological',
      description: 'Proper positioning techniques to improve comfort and prevent complications',
    },
    {
      name: 'Massage therapy',
      category: 'Non-Pharmacological',
      description: 'Therapeutic massage to reduce pain and promote relaxation',
    },
    {
      name: 'Heat application',
      category: 'Non-Pharmacological',
      description: 'Application of heat therapy for pain relief and muscle relaxation',
    },
    {
      name: 'Cold application',
      category: 'Non-Pharmacological',
      description: 'Application of cold therapy to reduce inflammation and pain',
    },
    {
      name: 'Breathing techniques',
      category: 'Non-Pharmacological',
      description: 'Guided breathing exercises to improve respiratory function and reduce anxiety',
    },
    {
      name: 'Oxygen therapy',
      category: 'Non-Pharmacological',
      description: 'Non-invasive oxygen support for respiratory comfort',
    },
    {
      name: 'Hydration support',
      category: 'Non-Pharmacological',
      description: 'Assistance with maintaining adequate fluid intake',
    },
    {
      name: 'Nutrition support',
      category: 'Non-Pharmacological',
      description: 'Dietary assistance and nutritional guidance',
    },
    {
      name: 'Physiotherapy',
      category: 'Non-Pharmacological',
      description: 'Physical therapy to maintain function and mobility',
    },
    {
      name: 'Gentle exercise',
      category: 'Non-Pharmacological',
      description: 'Low-impact exercises to maintain strength and mobility',
    },
    {
      name: 'Passive range-of-motion exercises',
      category: 'Non-Pharmacological',
      description: 'Assisted exercises to maintain joint flexibility',
    },
    {
      name: 'Skin care',
      category: 'Non-Pharmacological',
      description: 'Comprehensive skin care to prevent breakdown and promote comfort',
    },
    {
      name: 'Mouth care',
      category: 'Non-Pharmacological',
      description: 'Oral hygiene and mouth care for comfort and health',
    },
    {
      name: 'Pressure ulcer prevention',
      category: 'Non-Pharmacological',
      description: 'Strategies to prevent pressure sores and skin breakdown',
    },
    {
      name: 'Use of pressure-relieving devices',
      category: 'Non-Pharmacological',
      description: 'Specialized equipment to reduce pressure on vulnerable areas',
    },
    {
      name: 'Energy conservation techniques',
      category: 'Non-Pharmacological',
      description: 'Strategies to help patients conserve energy for important activities',
    },
    {
      name: 'Use of assistive devices',
      category: 'Non-Pharmacological',
      description: 'Equipment and tools to assist with daily activities and mobility',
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
