const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const newNames = [
  'PL1-SEC1-CVD01',
  'PL1-SEC1-CVD02',
  'PL1-SEC1-CVD03',
  'PL1-SEC1-CVD04',
  'PL1-SEC1-CVD05',
  'PL1-SEC1-CVD06',
  'PL1-SEC1-CVD07',
  'PL1-SEC1-CVD08',
  'PL1-SEC1-CVD09',
  'PL1-SEC1-CVD10',
];

async function main() {
  const existingReactors = await prisma.reactor.findMany({
    orderBy: { installedAt: 'asc' },
    include: { config: true },
  });

  console.log(`Found ${existingReactors.length} existing reactors.`);

  // Update existing reactors
  for (let i = 0; i < existingReactors.length; i++) {
    const r = existingReactors[i];
    const name = newNames[i];
    if (name) {
      await prisma.reactor.update({
        where: { id: r.id },
        data: { name },
      });
      console.log(`Updated reactor ${r.id} (${r.name}) -> ${name}`);
    }
  }

  // If there are additional names in newNames that don't exist yet, create them
  if (existingReactors.length < newNames.length) {
    const statuses = ['RUNNING', 'IDLE'];
    for (let i = existingReactors.length; i < newNames.length; i++) {
      const name = newNames[i];
      const created = await prisma.reactor.create({
        data: {
          name,
          status: statuses[(i - existingReactors.length) % statuses.length],
          model: 'Quantum CVD-X',
          location: 'Facility A, Sector ' + (i % 2 === 0 ? '1' : '2'),
          recipe: 'Diamond_LGD_Standard_v3',
          installedAt: new Date(Date.now() - Math.random() * 10000000000),
          lastMaintenance: new Date(Date.now() - Math.random() * 1000000000),
          config: {
            create: {
              minTemp: 820.0,
              maxTemp: 860.0,
              minPress: 16.0,
              maxPress: 20.0,
              minPower: 28.0,
              maxPower: 34.0,
              targetProd: 2.8,
            },
          },
        },
      });
      console.log(`Created new reactor ${created.id} -> ${name}`);
    }
  }

  const all = await prisma.reactor.findMany({ orderBy: { name: 'asc' } });
  console.log('Final reactors list:');
  all.forEach(r => console.log(`- ${r.name} (${r.status})`));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
