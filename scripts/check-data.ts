import { prisma } from './src/lib/prisma';

async function checkSources() {
  const count = await prisma.rssSource.count();
  const sources = await prisma.rssSource.findMany({
    select: { name: true, type: true }
  });
  
  console.log(`Total Sources: ${count}`);
  console.table(sources);
}

checkSources()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());