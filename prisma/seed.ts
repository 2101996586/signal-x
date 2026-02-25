import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const sources = [
  // 请用户在此处自行替换为个人的 RSS 源
  { name: 'Example Blog', url: 'https://example.com/feed.xml', type: 'TECH_NEWS' },
]

async function main() {
  console.log('Start seeding...')

  // 1. Clean up existing data
  console.log('Cleaning up existing RssSource data...')
  await prisma.rssSource.deleteMany({})
  console.log('Cleaned up.')

  // 2. Insert data one by one
  console.log('Inserting example source...')
  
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
