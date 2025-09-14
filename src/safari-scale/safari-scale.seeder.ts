import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedSafariScaleOptions() {
  console.log('Seeding Safari Scale Options...');

  const safariScaleData = [
    {
      animalId: 'giraffe',
      name: 'Giraffe Suffering: Distance',
      description:
        "Setting unrealistic expectations without considering local resources. Expresses skepticism about the local team's skills and expertise.",
      managementTips:
        "Humbly engage in confident discussions without surpassing the family's Ego.",
      icon: '🦒',
      sortOrder: 1,
    },
    {
      animalId: 'hyena',
      name: 'Hyena Suffering: Conflict',
      description:
        'Family conflicts reflect a lack of dignity, empathy and care. Experiencing mixed emotions is inevitable when someone plays the dual role of a patient and a social connection, which can lead to conflict.',
      managementTips:
        "Work with the family's leading figure to ensure the family's protection.",
      icon: '🐺',
      sortOrder: 2,
    },
    {
      animalId: 'tortoise',
      name: 'Tortoise Suffering: Armor',
      description:
        'A Strong shell signifies a deep belief in the potential of various cures, including miracles, philosophies, traditional healing, and religious beliefs. Offers a chance for redemption or the completion of unfinished tasks.',
      managementTips: 'Choose your words carefully to communicate carefully.',
      icon: '🐢',
      sortOrder: 3,
    },
    {
      animalId: 'chimpanzee',
      name: 'Chimpanzee Suffering: Pretension',
      description:
        'Families often gather information from varied sources and try to act like physicians, even without expertise to assess medical data. They mimic healthcare providers to assert family control and alleviate anxiety, believing this will help their partners by gathering information.',
      managementTips: 'Use simple words to explain complex issues.',
      icon: '🐵',
      sortOrder: 4,
    },
    {
      animalId: 'porcupine',
      name: 'Porcupine Suffering: Haunting',
      description:
        'Redirect every point of the present illness discussions to the prior trauma.',
      managementTips:
        'Provide team education, training, wellness measures to maintain resilience through emotionally intense interactions and distressing narratives.',
      icon: '🦔',
      sortOrder: 5,
    },
    {
      animalId: 'chameleon',
      name: 'Chameleon: Appearance',
      description:
        "Suffering is manifested in a family's desperate search to find solutions from any source. The reputation of the family matters; the suffering reflects the conflict between what the family understands about the patient's incurable illness and society's perception of their actions.",
      managementTips:
        'Establish early what "doing everything" means to the family, tailored information according to the audience and a series of family meeting may be necessary.',
      icon: '🦎',
      sortOrder: 6,
    },
    {
      animalId: 'ostrich',
      name: 'Ostrich Suffering: Avoidance',
      description:
        'Manifest suffering by avoiding the painful facts about a serious illness and poor prognosis and shielding from reality. It represent the battle between the physical reality of the diagnosis and the emotional pain of acceptance.',
      managementTips:
        'Avoid straightforward discussion and unambiguous language. Give space and time for the family to get out of their comfort zone and reach out to the medical team.',
      icon: '🐦',
      sortOrder: 7,
    },
    {
      animalId: 'ant',
      name: 'Ant Suffering: Community',
      description:
        'Suffering is manifested as a communal function with the belief that death and dying are important social experiences to prepare for with respect, dignity, and humanity.',
      managementTips:
        "Accurate, concise and clear advice. Learn the family's culture, beliefs, and customs to understand their motivation and goals. Provide communication, guidance and support as necessary.",
      icon: '🐜',
      sortOrder: 8,
    },
    {
      animalId: 'snake',
      name: 'Snake suffering: Scapegoat',
      description:
        'Suffering is expressed through blame. The suffering is so intense and deep it reflects the philosophy of stoicism. The family may misconstrue the palliative care as giving up on their patient.',
      managementTips:
        'Respond to the family with respect, dignity and compassion. Focus on what is best for the patient.',
      icon: '🐍',
      sortOrder: 9,
    },
    {
      animalId: 'elephant',
      name: 'Elephant suffering: Emotion',
      description:
        "Emotional expression and realistic decisions. Humanizing is valued more than theorizing. Appreciation of gentle honesty and practical advice. The family finds strength in shared memories, life review of milestones. The patient's illness is the source of family connection.",
      managementTips:
        'Compassion, empathy, care, a sense of humanity, appropriate physical contact and optimization of communication.',
      icon: '🐘',
      sortOrder: 10,
    },
    {
      animalId: 'buffalo',
      name: 'Buffalo: Anger',
      description:
        'Hostility, rudeness or vulgar language, physical threats and violence. The illness is perceived as a personal assault on patients and families and the medical team is seen as the assailant.',
      managementTips:
        'Remaining calm, polite, and confident, engaging three or more to manage unexpected behaviour, engaging local support and safety resources, consider having community meetings instead of family meetings.',
      icon: '🐃',
      sortOrder: 11,
    },
    {
      animalId: 'hippopotamus',
      name: 'Hippopotamus: Integration',
      description:
        'A combination of ancient and modern elements of society. Culture and values are rooted in traditional practice while embracing modern knowledge and technology. Understanding life and death in practical as well as philosophical perspectives.',
      managementTips:
        "Understand and respect traditional and modern approaches, identify the desired balance of elements to develop appropriate communication and avoid unnecessary conflict with the patient's family.",
      icon: '🦛',
      sortOrder: 12,
    },
  ];

  // Check if data already exists
  const existingCount = await prisma.safariScaleOption.count();
  if (existingCount > 0) {
    console.log('Safari Scale Options already exist, skipping seeding');
    return;
  }

  // Insert the data
  await prisma.safariScaleOption.createMany({
    data: safariScaleData,
  });

  console.log(`Seeded ${safariScaleData.length} Safari Scale Options`);
}

async function main() {
  await seedSafariScaleOptions();
  // Add other seeding functions here if needed
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

export { seedSafariScaleOptions };
