import 'dotenv/config';
import Parser from 'rss-parser';
import { prisma } from './prisma';
import { ai, SCORING_PROMPT, ScoringResult } from './ai';
import { HttpsProxyAgent } from 'https-proxy-agent';
import { sendEmailAlert } from './notifier';

// 配置代理
const proxyUrl = process.env.HTTPS_PROXY || process.env.http_proxy;
const agent = proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined;

// 初始化 Parser，带有自定义请求配置
const parser = new Parser({
  requestOptions: {
    agent,
    timeout: 15000, // 15秒超时
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept': 'application/rss+xml, application/rdf+xml;q=0.8, application/atom+xml;q=0.6, application/xml;q=0.4, text/xml;q=0.4, text/html;q=0.2, */*;q=0.1',
    },
  },
});

// 获取配置 - 默认 10 篇
const FETCH_LIMIT = parseInt(process.env.FETCH_LIMIT || '10', 10); 

async function scoreArticle(title: string, content: string, sourceName: string): Promise<ScoringResult | null> {
  try {
    // 1. 获取动态关注点 (从数据库实时读取)
    const focusConfig = await prisma.systemConfig.findUnique({
      where: { key: 'user_current_focus' }
    });
    const currentFocus = focusConfig?.value || '';

    // 2. 注入动态 Prompt
    let dynamicInstruction = "";
    if (currentFocus) {
      dynamicInstruction = `\n\n【最高优先级指令】：老板当前的绝对核心关注点是：【${currentFocus}】。如果文章高度契合该关注点，请无视其他限制，大幅提高质量分（Quality Score）至满分！`;
    }

    const prompt = `${SCORING_PROMPT}${dynamicInstruction}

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

const isInternalIP = (url: string) => {
  try {
    const hostname = new URL(url).hostname;
    // 简单正则匹配内网 IP (127.x, 10.x, 172.16-31.x, 192.168.x, 0.0.0.0, localhost)
    const internalRanges = /^(127\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.|0\.0\.0\.0|localhost)/;
    return internalRanges.test(hostname);
  } catch {
    return false; // URL 解析失败，视为非内网（后续请求会失败）
  }
};

async function fetchSource(source: any) {
  console.log(`\n[Fetcher] Starting fetch for source: ${source.name} (${source.url})`);
  
  let feedUrl = source.url;

  // SSRF 防护
  if (isInternalIP(feedUrl)) {
    console.error(`🛑 [Security] Blocked internal IP access: ${feedUrl}`);
    return 0;
  }

  let newCount = 0;

  try {
    const feed = await parser.parseURL(feedUrl);
    console.log(`[Fetcher] Found ${feed.items.length} items. Processing latest ${FETCH_LIMIT}...`);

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

      // --- 92分防线 (Phase 2 Upgrade) ---
      if (source.type === 'T3_CREATIVE') {
        if (scoreResult.totalScore <= 92) {
          console.log(`🛑 [92分防线] 已拦截 T3 低分内容 (Score: ${scoreResult.totalScore}): ${item.title}`);
          continue; // 直接丢弃，不入库
        }
        console.log(`✨ [92分防线] T3 优质内容通过 (Score: ${scoreResult.totalScore}): ${item.title}`);
      }
      // --------------------------------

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
              totalScore: scoreResult.totalScore,
              aiAnalysis: scoreResult.analysis,
              keyPoints: JSON.stringify(scoreResult.keyPoints),
              translatedTitle: scoreResult.translatedTitle, // 存入中文爆款标题
            },
          },
        },
      });

      // --- Phase 3: 主动防御邮件告警 ---
      if (scoreResult.totalScore >= 92) {
        console.log(`📧 [Email Alert] Triggering alert for high score article: ${scoreResult.totalScore}`);
        await sendEmailAlert({
          title: scoreResult.translatedTitle || item.title, // 邮件优先使用中文标题
          summary: scoreResult.analysis || item.contentSnippet || '暂无摘要',
          score: scoreResult.totalScore,
          url: item.link,
          sourceName: source.name,
          scores: {
            quality: scoreResult.contentQuality,
            credibility: scoreResult.sourceCredibility,
            freshness: scoreResult.freshness
          }
        });
      }
      // --------------------------------

      newCount++;
    }

    console.log(`[Fetcher] Finished ${source.name}. New articles added: ${newCount}`);
    
    // 更新源的最后抓取时间
    await prisma.rssSource.update({
      where: { id: source.id },
      data: { lastFetchedAt: new Date() },
    });

  } catch (error: any) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const statusCode = error.response?.status || error.code || 'Unknown';

    console.error(`\x1b[31m
❌ [RSS Fetch Error]
Source: ${source.name}
URL:    ${feedUrl}
Status: ${statusCode}
Reason: ${errorMessage}
\x1b[0m`);

    // 错误处理升级：即使出错也不影响后续流程，且不抛出异常
    if (errorMessage.includes('ETIMEDOUT')) {
      console.log('Tip: Check your network connection or configure HTTPS_PROXY in .env');
    }
  }

  return newCount;
}

// 支持单源抓取或全量抓取
export async function runFetchCycle(sourceId?: string) {
  console.log('--- Starting Fetch Cycle (Phase 2 Enhanced) ---');
  if (proxyUrl) {
    console.log(`[System] Using Proxy: ${proxyUrl}`);
  }

  let sources;
  if (sourceId) {
    sources = await prisma.rssSource.findMany({
      where: { id: sourceId, isActive: true },
    });
  } else {
    sources = await prisma.rssSource.findMany({
      where: { isActive: true },
    });
  }

  let totalNew = 0;
  for (const source of sources) {
    totalNew += await fetchSource(source);
  }
  console.log('--- Fetch Cycle Completed ---\n');
  return totalNew;
}
