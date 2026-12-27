import { PrismaClient, HabitFrequency, HabitType, ThemeMode } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding HabitFlow database...');

  const defaultCategories = [
    { name: 'Health & Fitness', color: '#06B6D4', icon: 'heartbeat', isDefault: true },
    { name: 'Mindfulness', color: '#818CF8', icon: 'brain', isDefault: true },
    { name: 'Productivity', color: '#6366F1', icon: 'bolt', isDefault: true },
    { name: 'Learning', color: '#A855F7', icon: 'book', isDefault: true },
    { name: 'Nutrition & Hydration', color: '#10B981', icon: 'droplet', isDefault: true },
  ];

  for (const cat of defaultCategories) {
    const existing = await prisma.habitCategory.findFirst({
      where: { userId: null, name: cat.name },
    });
    if (!existing) {
      await prisma.habitCategory.create({ data: cat });
    }
  }

  const achievements = [
    {
      code: 'FIRST_CHECKIN',
      name: 'First Step',
      description: 'Complete your very first habit check-in.',
      icon: 'sparkles',
      badgeColor: '#06B6D4',
      targetValue: 1,
      category: 'MILESTONE',
    },
    {
      code: 'STREAK_7',
      name: '7-Day Momentum',
      description: 'Maintain a 7-day streak on any habit.',
      icon: 'flame',
      badgeColor: '#818CF8',
      targetValue: 7,
      category: 'CHALLENGE',
    },
    {
      code: 'STREAK_30',
      name: '30-Day Mastery',
      description: 'Complete a 30-day habit challenge without breaking.',
      icon: 'trophy',
      badgeColor: '#F59E0B',
      targetValue: 30,
      category: 'CHALLENGE',
    },
    {
      code: 'CONSISTENCY_90',
      name: 'Iron Consistency',
      description: 'Achieve a 90%+ consistency score across active habits.',
      icon: 'shield',
      badgeColor: '#10B981',
      targetValue: 90,
      category: 'CONSISTENCY',
    },
  ];

  for (const ach of achievements) {
    await prisma.achievement.upsert({
      where: { code: ach.code },
      update: ach,
      create: ach,
    });
  }

  // Demo account for development & evaluation
  const demoEmail = 'demo@habitflow.app';
  const existingDemo = await prisma.user.findUnique({ where: { email: demoEmail } });

  if (!existingDemo) {
    const passwordHash = await bcrypt.hash('DemoPass123!', 12);
    const demoUser = await prisma.user.create({
      data: {
        email: demoEmail,
        passwordHash,
        fullName: 'Alex Rivera',
        settings: {
          create: {
            theme: ThemeMode.DARK,
            timezone: 'UTC',
          },
        },
      },
    });

    const healthCat = await prisma.habitCategory.findFirst({ where: { name: 'Health & Fitness' } });
    const learningCat = await prisma.habitCategory.findFirst({ where: { name: 'Learning' } });

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    await prisma.habit.create({
      data: {
        userId: demoUser.id,
        categoryId: healthCat?.id,
        name: 'Drink 3 liters of water',
        description: 'Stay hydrated throughout the day',
        type: HabitType.NUMERIC,
        icon: 'droplet',
        color: '#06B6D4',
        frequency: HabitFrequency.DAILY,
        targetValue: 3,
        unit: 'liters',
        startDate: today,
        schedules: { create: { daysOfWeek: [0, 1, 2, 3, 4, 5, 6], timesPerDay: 1 } },
        streak: { create: { currentStreak: 0, longestStreak: 0 } },
      },
    });

    await prisma.habit.create({
      data: {
        userId: demoUser.id,
        categoryId: learningCat?.id,
        name: 'Read 20 pages',
        description: 'Daily non-fiction or technical reading',
        type: HabitType.NUMERIC,
        icon: 'book',
        color: '#818CF8',
        frequency: HabitFrequency.DAILY,
        targetValue: 20,
        unit: 'pages',
        startDate: today,
        schedules: { create: { daysOfWeek: [0, 1, 2, 3, 4, 5, 6], timesPerDay: 1 } },
        streak: { create: { currentStreak: 0, longestStreak: 0 } },
      },
    });
  }

  console.log('✅ HabitFlow seed completed.');
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
