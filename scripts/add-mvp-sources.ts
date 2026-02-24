import { prisma } from '../src/lib/prisma';

const MVP_SOURCES = [
  { name: 'Hacker News', type: 'T0_AI_PRODUCT', url: 'https://hnrss.org/front' },
  { name: 'GitHub Trending', type: 'T0_AI_PRODUCT', url: 'https://mshibanami.github.io/GitHubTrendingRSS/daily/all.xml' },
  { name: 'Dev.to', type: 'T0_AI_PRODUCT', url: 'https://dev.to/feed' },
  { name: 'Lobsters', type: 'T0_AI_PRODUCT', url: 'https://lobste.rs/rss' },
];

async function main() {
  console.log('🚨 Adding MVP Sources to Phase 2...');

  for (const source of MVP_SOURCES) {
    // 使用 upsert 防止重复添加
    const existing = await prisma.rssSource.findFirst({
      where: { url: source.url }
    });

    if (existing) {
      console.log(`⚠️ Source already exists: ${source.name}`);
      // 更新 type 以确保分类正确
      await prisma.rssSource.update({
        where: { id: existing.id },
        data: { type: source.type }
      });
      console.log(`🔄 Updated type for: ${source.name}`);
    } else {
      await prisma.rssSource.create({
        data: {
          name: source.name,
          type: source.type,
          url: source.url,
          isActive: true,
        },
      });
      console.log(`✅ Added source: ${source.name}`);
    }
  }

  console.log('✨ MVP Sources Merged.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
