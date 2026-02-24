import { prisma } from '../src/lib/prisma';

async function main() {
  const latest = await prisma.article.findMany({
    take: 3,
    orderBy: { fetchedAt: 'desc' },
    include: { signals: true, source: true }
  });

  console.log('Latest Articles:');
  for (const a of latest) {
    console.log(`\nTitle: ${a.title}`);
    console.log(`Score: ${a.signals?.totalScore}`);
    console.log(`Analysis: ${a.signals?.aiAnalysis}`);
    console.log(`KeyPoints: ${a.signals?.keyPoints}`);
  }
}

main().finally(() => prisma.$disconnect());
