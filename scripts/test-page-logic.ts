import { prisma } from '../src/lib/prisma';

async function getArticles(sourceType?: string) {
  let where: any = {};

  if (sourceType && sourceType !== 'ALL') {
    if (sourceType === 'DEV_TO') {
      where = { source: { type: { in: ['DEV_TO', 'LOBSTERS'] } } };
    } else {
      where = { source: { type: sourceType } };
    }
  }
  
  return prisma.article.findMany({
    where,
    select: { title: true, source: { select: { type: true } } },
    take: 5
  });
}

async function main() {
  console.log('--- Testing ALL ---');
  const all = await getArticles('ALL');
  console.log(all.map(a => a.source.type));

  console.log('\n--- Testing HACKER_NEWS ---');
  const hn = await getArticles('HACKER_NEWS');
  console.log(hn.map(a => a.source.type));

  console.log('\n--- Testing GITHUB ---');
  const gh = await getArticles('GITHUB');
  console.log(gh.map(a => a.source.type));
}

main().finally(() => prisma.$disconnect());
