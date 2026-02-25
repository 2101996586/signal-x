import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const sources = [
  { name: 'Simon Willison', url: 'https://simonwillison.net/atom/entries/', type: 'AI_LLM' },
  { name: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml', type: 'AI_LLM' },
  { name: "Lenny's Newsletter", url: 'https://www.lennysnewsletter.com/feed', type: 'PRODUCT_GROWTH' },
  { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', type: 'CRYPTO_FINANCE' },
  { name: 'Bankless', url: 'https://www.bankless.com/feed', type: 'CRYPTO_FINANCE' },
  { name: 'Stratechery', url: 'https://stratechery.com/feed/', type: 'MARKETING_BIZ' },
  { name: 'International Psychoanalysis', url: 'https://internationalpsychoanalysis.net/feed/', type: 'PSYCHOLOGY' },
  { name: 'Beck Institute', url: 'https://beckinstitute.org/feed/', type: 'PSYCHOLOGY' },
  { name: 'Psychology Today', url: 'https://www.psychologytoday.com/intl/front/feed', type: 'PSYCHOLOGY' },
  { name: 'Wait But Why', url: 'https://waitbutwhy.com/feed', type: 'THINKING_LEARNING' },
  { name: 'Game Developer', url: 'https://www.gamedeveloper.com/rss.xml', type: 'GAME_ART' },
  { name: 'PetaPixel', url: 'https://petapixel.com/feed/', type: 'PHOTOGRAPHY' },
  { name: 'Hacker News', url: 'https://news.ycombinator.com/rss', type: 'TECH_NEWS' },
  { name: 'GitHub Trending', url: 'https://mshibanami.github.io/GitHubTrendingRSS/daily/all.xml', type: 'DEV_TRENDS' },
  { name: 'Dev.to', url: 'https://dev.to/feed', type: 'DEV_COMMUNITY' },
  { name: 'Lobsters', url: 'https://lobste.rs/rss', type: 'TECH_NEWS' },
]

async function main() {
  console.log('Start seeding...')

  // 1. Clean up existing data
  console.log('Cleaning up existing RssSource data...')
  await prisma.rssSource.deleteMany({})
  console.log('Cleaned up.')

  // 2. Insert data one by one
  console.log('Inserting 16 sources...')
  
  for (const source of sources) {
    await prisma.rssSource.create({
      data: {
        name: source.name,
        url: source.url,
        type: source.type,
        isActive: true,
        fetchInterval: 60,
      }
    })
    console.log(`Created source: ${source.name}`)
  }

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
