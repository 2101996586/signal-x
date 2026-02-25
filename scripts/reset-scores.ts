import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Starting full score reset...');
  
  // 1. Reset all scores to 0
  const updateResult = await prisma.signal.updateMany({
    data: {
      totalScore: 0,
      contentQuality: 0,
      sourceCredibility: 0,
      freshness: 0,
      aiAnalysis: null,
      keyPoints: null,
      translatedTitle: null,
    }
  });

  console.log(`✅ Reset ${updateResult.count} signals to 0.`);
  
  // 2. Clear lastFetchedAt to force re-fetch (optional, but good for fresh start)
  // await prisma.rssSource.updateMany({
  //   data: { lastFetchedAt: null }
  // });
  // console.log('✅ Reset lastFetchedAt for all sources.');

  console.log('\n⚠️  To re-score, please run the fetch script manually:');
  console.log('   npx tsx scripts/fetch.ts');
  console.log('\nNOTE: Since we only fetch *new* articles by default, existing articles might not be re-scored automatically unless we delete them.');
  console.log('For a TRUE fresh start with new strict scoring, we should probably delete articles too?');
  
  // Ask for confirmation (simulated here since it's a script)
  console.log('\n🗑️  Deleting all articles to force re-fetch and re-score with STRICT mode...');
  await prisma.article.deleteMany({});
  console.log('✅ All articles deleted.');

  console.log('\n🚀 Ready! Now run: npx tsx scripts/fetch.ts');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
