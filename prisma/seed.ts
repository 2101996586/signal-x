import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. 创建 RSS 源
  const sources = [
    { name: 'Hacker News', type: 'HACKER_NEWS', url: 'https://news.ycombinator.com/rss', baseScore: 90 },
    { name: 'GitHub Trending', type: 'GITHUB', url: 'https://github.com/trending', baseScore: 85 },
    { name: 'Dev.to', type: 'DEV_TO', url: 'https://dev.to/feed', baseScore: 80 },
  ];

  for (const s of sources) {
    await prisma.rssSource.create({
      data: s,
    });
  }

  // 2. 获取源 ID
  const hn = await prisma.rssSource.findFirst({ where: { type: 'HACKER_NEWS' } });
  const gh = await prisma.rssSource.findFirst({ where: { type: 'GITHUB' } });

  if (!hn || !gh) return;

  // 3. 创建示例文章与评分
  const articles = [
    {
      sourceId: hn.id,
      title: "Show HN: Signal-X - An AI-powered news aggregator for solo hackers",
      url: "https://github.com/signal-x/core",
      summary: "I built a local-first news aggregator that uses DeepSeek to score articles based on quality and credibility. It runs on SQLite and helps me filter noise.",
      publishedAt: new Date(),
      signals: {
        create: {
          contentQuality: 95,
          sourceCredibility: 90,
          freshness: 100,
          totalScore: 95.0,
          aiAnalysis: "Highly relevant tool for the target audience. Strong technical depth and practical utility.",
          keyPoints: JSON.stringify(["Local-first", "AI Scoring", "SQLite"]),
        }
      }
    },
    {
      sourceId: gh.id,
      title: "deepseek-ai/DeepSeek-V3",
      url: "https://github.com/deepseek-ai/DeepSeek-V3",
      summary: "Open source mixture-of-experts language model with 671B parameters.",
      publishedAt: new Date(Date.now() - 3600000), // 1 hour ago
      signals: {
        create: {
          contentQuality: 98,
          sourceCredibility: 95,
          freshness: 90,
          totalScore: 94.5,
          aiAnalysis: "Groundbreaking open source model release. High impact on the AI community.",
          keyPoints: JSON.stringify(["LLM", "Open Source", "MoE"]),
        }
      }
    },
    {
      sourceId: hn.id,
      title: "PostgreSQL is all you need",
      url: "https://example.com/pg-is-all-you-need",
      summary: "A deep dive into why modern PostgreSQL features replace Redis, Kafka, and Vector DBs for 99% of use cases.",
      publishedAt: new Date(Date.now() - 7200000),
      signals: {
        create: {
          contentQuality: 88,
          sourceCredibility: 85,
          freshness: 70,
          totalScore: 82.5,
          aiAnalysis: "Solid technical argument backed by benchmarks. slightly controversial but well-reasoned.",
          keyPoints: JSON.stringify(["Database", "Architecture", "Simplification"]),
        }
      }
    },
    {
      sourceId: gh.id,
      title: "facebook/react",
      url: "https://github.com/facebook/react",
      summary: "A declarative, efficient, and flexible JavaScript library for building user interfaces.",
      publishedAt: new Date(Date.now() - 86400000), // 1 day ago
      signals: {
        create: {
          contentQuality: 90,
          sourceCredibility: 100,
          freshness: 40,
          totalScore: 75.0,
          aiAnalysis: "Standard library update. High credibility but low freshness factor.",
          keyPoints: JSON.stringify(["UI", "Frontend", "Legacy"]),
        }
      }
    }
  ];

  for (const a of articles) {
    await prisma.article.create({
      data: a,
    });
  }

  console.log('Seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
