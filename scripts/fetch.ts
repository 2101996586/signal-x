import 'dotenv/config';
import Parser from 'rss-parser';
import cron from 'node-cron';
import { prisma } from '../src/lib/prisma';
import { ai, SCORING_PROMPT, ScoringResult } from '../src/lib/ai';
import { HttpsProxyAgent } from 'https-proxy-agent';

// 配置代理
const proxyUrl = process.env.HTTPS_PROXY || process.env.http_proxy;
const agent = proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined;

// 初始化 Parser，带有自定义请求配置
const parser = new Parser({
  requestOptions: {
    agent,
    timeout: 30000, // 30秒超时
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    },
  },
});

// 获取配置
const FETCH_LIMIT = parseInt(process.env.FETCH_LIMIT || '5', 10); // 每次每个源最多抓取5篇，节省token
const CRON_SCHEDULE = '0 * * * *'; // 每小时执行一次 (0分时)

async function scoreArticle(title: string, content: string, sourceName: string): Promise<ScoringResult | null> {
  try {
    const prompt = `${SCORING_PROMPT}

文章标题: ${title}
来源: ${sourceName}
摘要/内容: ${content.substring(0, 1000)}... (截取前1000字)`;

    const completion = await ai.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'deepseek-chat', // 使用 DeepSeek V3 或 R1
      response_format: { type: 'json_object' }, // 强制 JSON
    });

    const result = completion.choices[0].message.content;
    if (!result) return null;

    const parsed = JSON.parse(result);
    
    // 手动计算总分 (防止 AI 漏算或算错)
    // 权重: 质量 40%, 可信度 35%, 新鲜度 25%
    const totalScore = Math.round(
      (parsed.contentQuality * 0.4) + 
      (parsed.sourceCredibility * 0.35) + 
      (parsed.freshness * 0.25)
    );

    return {
      ...parsed,
      totalScore,
    } as ScoringResult;
  } catch (error) {
    console.error(`[AI Error] Failed to score article "${title}":`, error);
    return null;
  }
}

async function fetchSource(source: any) {
  console.log(`\n[Fetcher] Starting fetch for source: ${source.name} (${source.url})`);
  
  // 修正 GitHub Trending URL (临时修正，如果数据库里是错的话)
  let feedUrl = source.url;
  if (source.url === 'https://github.com/trending') {
    console.log('[Fetcher] Auto-correcting GitHub Trending URL to GitHub Blog Feed');
    feedUrl = 'https://github.blog/feed/';
  }

  try {
    const feed = await parser.parseURL(feedUrl);
    console.log(`[Fetcher] Found ${feed.items.length} items. Processing latest ${FETCH_LIMIT}...`);

    let processedCount = 0;
    
    // 只处理最新的 N 篇
    for (const item of feed.items.slice(0, FETCH_LIMIT)) {
      if (!item.link || !item.title) continue;

      // 1. 检查是否已存在
      const existing = await prisma.article.findUnique({
        where: {
          sourceId_url: {
            sourceId: source.id,
            url: item.link,
          },
        },
      });

      if (existing) {
        // console.log(`[Fetcher] Skipped existing: ${item.title}`);
        continue;
      }

      console.log(`[Fetcher] New article found: ${item.title}`);

      // 2. AI 评分
      const contentForAI = item.contentSnippet || item.content || item.summary || '';
      const scoreResult = await scoreArticle(item.title, contentForAI, source.name);

      if (!scoreResult) {
        console.log(`[Fetcher] AI scoring failed, skipping article.`);
        continue;
      }

      console.log(`[Fetcher] Scored: ${scoreResult.totalScore} (Q:${scoreResult.contentQuality} C:${scoreResult.sourceCredibility} F:${scoreResult.freshness})`);

      // 3. 存入数据库
      await prisma.article.create({
        data: {
          title: item.title,
          url: item.link,
          content: item.content,
          summary: item.contentSnippet || item.summary,
          publishedAt: item.isoDate ? new Date(item.isoDate) : new Date(),
          sourceId: source.id,
          tags: JSON.stringify(item.categories || []),
          signals: {
            create: {
              contentQuality: scoreResult.contentQuality,
              sourceCredibility: scoreResult.sourceCredibility,
              freshness: scoreResult.freshness,
              totalScore: scoreResult.totalScore, // 现在有了
              aiAnalysis: scoreResult.analysis,
              keyPoints: JSON.stringify(scoreResult.keyPoints),
            },
          },
        },
      });

      processedCount++;
    }

    console.log(`[Fetcher] Finished ${source.name}. New articles added: ${processedCount}`);
    
    // 更新源的最后抓取时间
    await prisma.rssSource.update({
      where: { id: source.id },
      data: { lastFetchedAt: new Date() },
    });

  } catch (error) {
    console.error(`[Fetcher] Error fetching ${source.name}:`, error);
    if (error instanceof Error && error.message.includes('ETIMEDOUT')) {
      console.log('Tip: Check your network connection or configure HTTPS_PROXY in .env');
    }
  }
}

async function run() {
  console.log('--- Starting Fetch Cycle ---');
  if (proxyUrl) {
    console.log(`[System] Using Proxy: ${proxyUrl}`);
  }

  const sources = await prisma.rssSource.findMany({
    where: { isActive: true },
  });

  for (const source of sources) {
    await fetchSource(source);
  }
  console.log('--- Fetch Cycle Completed ---\n');
}

// 主入口
if (require.main === module) {
  // 如果带有 --cron 参数，则启动定时任务
  if (process.argv.includes('--cron')) {
    console.log(`[Scheduler] Starting cron job with schedule: ${CRON_SCHEDULE}`);
    // 立即执行一次
    run();
    // 启动定时
    cron.schedule(CRON_SCHEDULE, run);
  } else {
    // 否则只运行一次
    run()
      .catch(console.error)
      .finally(() => prisma.$disconnect());
  }
}
