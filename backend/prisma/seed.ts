import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const workTypes = [
  { name: 'Кладка перегородок', defaultUnit: 'м²' },
  { name: 'Монтаж опалубки', defaultUnit: 'м²' },
  { name: 'Бетонирование фундамента', defaultUnit: 'м³' },
  { name: 'Армирование плиты', defaultUnit: 'т' },
  { name: 'Штукатурные работы', defaultUnit: 'м²' },
  { name: 'Монтаж инженерных сетей', defaultUnit: 'п.м.' },
  { name: 'Устройство стяжки', defaultUnit: 'м²' },
  { name: 'Кровельные работы', defaultUnit: 'м²' },
];

async function main() {
  for (const wt of workTypes) {
    await prisma.workType.upsert({
      where: { name: wt.name },
      update: { defaultUnit: wt.defaultUnit },
      create: wt,
    });
  }
  console.log(`Seeded ${workTypes.length} work types`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
