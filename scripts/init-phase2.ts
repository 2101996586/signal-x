import { prisma } from '../src/lib/prisma';

const SOURCES = [
  // T0_AI与产品
  { name: 'Simon Willison', type: 'T0_AI_PRODUCT', url: 'https://simonwillison.net/atom/entries/' },
  { name: 'Hugging Face Blog', type: 'T0_AI_PRODUCT', url: 'https://huggingface.co/blog/feed.xml' },
  { name: 'Lenny\'s Newsletter', type: 'T0_AI_PRODUCT', url: 'https://www.lennysnewsletter.com/feed' },

  // T1_搞钱与商业
  { name: 'CoinDesk', type: 'T1_MONEY_BIZ', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
  { name: 'Bankless', type: 'T1_MONEY_BIZ', url: 'https://www.bankless.com/feed' },
  { name: 'Seth\'s Blog', type: 'T1_MONEY_BIZ', url: 'https://seths.blog/feed/' },

  // T2_深度心理学
  { name: 'Intl Psychoanalysis', type: 'T2_PSYCHOLOGY', url: 'https://internationalpsychoanalysis.net/feed/' },
  { name: 'Beck Institute (CBT)', type: 'T2_PSYCHOLOGY', url: 'https://beckinstitute.org/feed/' },
  { name: 'Psychology Today', type: 'T2_PSYCHOLOGY', url: 'https://www.psychologytoday.com/intl/front/feed' },
  { name: 'Farnam Street', type: 'T2_PSYCHOLOGY', url: 'https://fs.blog/feed/' },

  // T3_视觉与创意
  { name: '80 Level', type: 'T3_CREATIVE', url: 'https://80.lv/rss' },
  { name: 'PetaPixel', type: 'T3_CREATIVE', url: 'https://petapixel.com/feed/' },
];

async function main() {
  console.log('🚨 Starting Phase 2 Initialization...');

  // 1. 清空数据
  await prisma.signal.deleteMany({});
  await prisma.article.deleteMany({});
  await prisma.rssSource.deleteMany({});
  console.log('✅ Old data cleared.');

  // 2. 写入新源
  for (const source of SOURCES) {
    await prisma.rssSource.create({
      data: {
        name: source.name,
        type: source.type,
        url: source.url,
        isActive: true,
      },
    });
    console.log(`✅ Added source: ${source.name} [${source.type}]`);
  }

  console.log('✨ Phase 2 Initialization Completed.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
