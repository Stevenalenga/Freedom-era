import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Prisma CLI only loads .env; also pick up ADMIN_* from .env.local.
try {
  process.loadEnvFile('.env.local');
} catch {
  // .env.local is optional
}

const prisma = new PrismaClient();

type SeedQuestion = {
  key: string;
  text: string;
  weight: number;
  options: [string, number][];
};

const questions: SeedQuestion[] = [
  {
    key: 'product_interest',
    text: 'What type of coverage are you most interested in?',
    weight: 1,
    options: [
      ['Final Expense', 8],
      ['Term Life', 8],
      ['Indexed Universal Life', 10],
      ['Annuity', 10],
      ['Medicare', 6],
      ['Not sure yet', 2],
    ],
  },
  {
    key: 'timeline',
    text: 'When are you looking to get coverage in place?',
    weight: 3,
    options: [
      ['As soon as possible', 10],
      ['Within 30 days', 7],
      ['In 1-3 months', 4],
      ['Just researching', 1],
    ],
  },
  {
    key: 'coverage_amount',
    text: 'How much coverage are you considering?',
    weight: 2,
    options: [
      ['Under $10,000', 2],
      ['$10,000 - $50,000', 5],
      ['$50,000 - $250,000', 8],
      ['Over $250,000', 10],
    ],
  },
  {
    key: 'monthly_budget',
    text: 'What monthly budget are you comfortable with?',
    weight: 2,
    options: [
      ['Under $30', 2],
      ['$30 - $75', 5],
      ['$75 - $150', 8],
      ['Over $150', 10],
    ],
  },
  {
    key: 'age_range',
    text: 'What is your age range?',
    weight: 1,
    options: [
      ['18 - 39', 6],
      ['40 - 54', 9],
      ['55 - 69', 10],
      ['70+', 6],
    ],
  },
  {
    key: 'health_status',
    text: 'How would you describe your overall health?',
    weight: 1,
    options: [
      ['Excellent', 10],
      ['Good', 8],
      ['Fair', 5],
      ['Serious conditions', 3],
    ],
  },
  {
    key: 'existing_coverage',
    text: 'Do you currently have life insurance?',
    weight: 1,
    options: [
      ['No coverage', 10],
      ['Coverage, but not enough', 8],
      ['Fully covered', 2],
    ],
  },
  {
    key: 'macho_marital',
    text: 'What is your marital status?',
    weight: 1,
    options: [
      ['Married or living with a partner', 10],
      ['Widowed or divorced', 5],
      ['Single', 3],
    ],
  },
  {
    key: 'macho_employment',
    text: 'What is your current employment situation?',
    weight: 2,
    options: [
      ['Full-time career', 10],
      ['Self-employed or business owner', 10],
      ['Part-time or seasonal work', 5],
      ['Retired', 4],
      ['Not currently working', 1],
    ],
  },
  {
    key: 'macho_dependents',
    text: 'Do you have children or other dependents who rely on you?',
    weight: 2,
    options: [
      ['Yes', 10],
      ['No', 3],
    ],
  },
  {
    key: 'macho_home',
    text: 'Do you own your home?',
    weight: 1,
    options: [
      ['Yes, with a mortgage', 10],
      ['Yes, paid off', 8],
      ['No, I rent or live with family', 2],
    ],
  },
  {
    key: 'macho_assets',
    text: 'Do you have savings, retirement accounts, or other assets to protect?',
    weight: 1,
    options: [
      ['Yes, significant', 10],
      ['Some', 6],
      ['Little or none', 1],
    ],
  },
];

async function seedScoring() {
  for (const [index, question] of questions.entries()) {
    const existing = await prisma.scoreQuestion.findUnique({ where: { key: question.key } });
    if (existing) {
      continue;
    }
    await prisma.scoreQuestion.create({
      data: {
        key: question.key,
        text: question.text,
        weight: question.weight,
        sortOrder: index,
        options: {
          create: question.options.map(([label, points], optionIndex) => ({ label, points, sortOrder: optionIndex })),
        },
      },
    });
  }

  await prisma.scoringSetting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, hotThreshold: 70, warmThreshold: 40 },
  });

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.adminUser.upsert({
      where: { email },
      update: { passwordHash },
      create: { email, name: 'Admin', passwordHash },
    });
  } else {
    console.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set; skipping admin user seed.');
  }
}

async function main() {
  await seedScoring();

  const lilian = await prisma.agent.upsert({
    where: { slug: 'lilian-agembo' },
    update: {},
    create: {
      slug: 'lilian-agembo',
      fullName: 'Lilian Agembo',
      email: 'lilian@example.com',
      phone: '(555) 100-1001',
      stateLicense: 'TX-LIFE-11928',
    },
  });

  await prisma.user.upsert({
    where: { email: 'member@example.com' },
    update: {},
    create: {
      fullName: 'Member Name',
      email: 'member@example.com',
      phone: '(555) 010-2727',
      preferredContactWindow: 'Weekdays, 10am-2pm',
      assignedAgentId: lilian.id,
    },
  });

  await prisma.lead.createMany({
    data: [
      {
        fullName: 'Brenda Lopez',
        email: 'brenda@example.com',
        phone: '(555) 300-1101',
        source: 'Website Form',
        product: 'Final Expense',
        state: 'TX',
        status: 'New',
        responseMinutes: 8,
        assignedAgentId: lilian.id,
      },
      {
        fullName: 'Chris Morgan',
        email: 'chris@example.com',
        phone: '(555) 300-1102',
        source: 'Referral',
        product: 'Term Life',
        state: 'GA',
        status: 'Contacted',
        responseMinutes: 13,
        assignedAgentId: lilian.id,
      },
    ],
    skipDuplicates: true,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
