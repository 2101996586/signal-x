import { prisma } from "@/lib/prisma";
import { ArticleCard } from "@/components/article-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { FetchButton } from "@/components/fetch-button";
import { Sparkles } from "lucide-react";

// 强制动态渲染，保证获取最新数据，击穿缓存
export const dynamic = 'force-dynamic';

async function getArticles(sourceType?: string) {
  let where: any = {};

  // 构建过滤条件
  if (sourceType && sourceType !== 'ALL') {
    if (sourceType === 'MY_FAVORITES') {
      where = {
        favorites: { some: {} }
      };
    } else if (sourceType === 'TECH_NEWS') {
      // 示例分类：技术动态
      where = {
        source: {
          type: { in: ['TECH_NEWS', 'AI_LLM', 'DEV_TRENDS', 'DEV_COMMUNITY'] }
        },
        signals: {
          totalScore: { gte: 80 }
        }
      };
    } else if (sourceType === 'PRODUCT_DESIGN') {
      // 示例分类：产品与设计
      where = {
        source: {
          type: { in: ['PRODUCT_GROWTH', 'GAME_ART', 'PHOTOGRAPHY'] }
        },
        signals: {
          totalScore: { gte: 80 }
        }
      };
    } else if (sourceType === 'BUSINESS') {
      // 示例分类：商业与思维
      where = {
        source: {
          type: { in: ['CRYPTO_FINANCE', 'MARKETING_BIZ', 'PSYCHOLOGY', 'THINKING_LEARNING'] }
        },
        signals: {
          totalScore: { gte: 80 }
        }
      };
    } else {
      where = { 
        source: { type: sourceType },
        signals: {
          totalScore: { gte: 80 }
        }
      };
    }
  } else {
    // ALL - 全部情报 (也要过滤 80+)
    where = {
      signals: {
        totalScore: { gte: 80 }
      }
    };
  }
  
  return prisma.article.findMany({
    where,
    include: {
      source: true,
      signals: true,
      favorites: true,
    },
    orderBy: {
      signals: {
        totalScore: 'desc',
      },
    },
    take: 100, // Phase 3 Upgrade: Limit 100
  });
}

// Phase 2 全新分类体系
const TAB_LABELS: Record<string, string> = {
  ALL: '全部情报',
  TECH_NEWS: '🤖 技术动态',
  PRODUCT_DESIGN: '🎨 产品与设计',
  BUSINESS: '💰 商业与思维',
  MY_FAVORITES: '我的收藏',
};

// Next.js 15+ searchParams 是 Promise
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const currentSource = (params.source as string) || 'ALL';
  
  const articles = await getArticles(currentSource);

  // 3. 获取每日精华 (Daily Essence) - 跨分类，只看分数 Top 10 (必须 >= 80分)
  // 获取今天的开始时间
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const dailyEssence = await prisma.article.findMany({
    where: {
      publishedAt: {
        gte: today, // 只看今天的
      },
      signals: {
        totalScore: {
          gte: 80, // 每日精华只展示 80 分以上的
        },
      },
    },
    include: {
      source: true,
      signals: true,
      favorites: true,
    },
    orderBy: {
      signals: {
        totalScore: 'desc', // 分数倒序
      },
    },
    take: 10, // 只取前 10
  });

  // 获取最后更新时间
  const lastUpdate = await prisma.rssSource.findFirst({
    orderBy: { lastFetchedAt: 'desc' },
    select: { lastFetchedAt: true }
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-6 py-20 md:px-8">
        {/* 极简 Header */}
        <div className="mb-16 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-mono">
              Signal-X <span className="text-amber-500">.</span> Phase 3
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground leading-relaxed">
              AI 驱动的跨界情报中心，专为超级产品经理打造。
              <span className="block mt-2 text-sm font-mono text-zinc-400 bg-zinc-100/50 inline-block px-2 py-1 rounded">
                拒绝噪音，只看信号 (Score &gt;= 80)
              </span>
            </p>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <FetchButton lastFetchedAt={lastUpdate?.lastFetchedAt} />
          </div>
        </div>

        {/* 🏆 每日精华 (Daily Essence) */}
        {dailyEssence.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <span className="text-2xl">🏆</span>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">每日精华</h2>
              <span className="text-sm text-muted-foreground ml-2 font-mono">
                Top 10 High-Signal Articles
              </span>
            </div>
            
            <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
              {dailyEssence.map((article, index) => (
                <div key={article.id} className="relative group">
                  {/* 金边特效 */}
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 to-yellow-600 rounded-xl opacity-30 group-hover:opacity-100 transition duration-500 blur-sm"></div>
                  <div className="relative">
                    <ArticleCard article={article} index={index} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 标签页 */}
        <Tabs value={currentSource} className="w-full">
          <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <TabsList className="h-auto flex-wrap bg-zinc-100/50 p-1 gap-1">
              {Object.keys(TAB_LABELS).map((tab) => (
                <TabsTrigger 
                  key={tab} 
                  value={tab}
                  className="rounded-md px-4 py-2 text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-foreground text-muted-foreground transition-all"
                  asChild
                >
                  <Link href={`/?source=${tab}`} replace>
                    {TAB_LABELS[tab]}
                  </Link>
                </TabsTrigger>
              ))}
            </TabsList>
            
            <span className="hidden text-xs font-mono text-zinc-400 sm:inline-block">
              {articles.length} signals found
            </span>
          </div>

          {/* 内容区域 */}
          <TabsContent value={currentSource} className="mt-0 focus-visible:outline-none focus-visible:ring-0">
            <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
              {articles.length === 0 ? (
                <div className="col-span-full py-32 text-center">
                    <div className="text-muted-foreground py-12">
                      <p className="text-lg font-medium mb-2">系统纯净初始化完成</p>
                      <p className="text-sm">
                        {currentSource === 'MY_FAVORITES' 
                          ? '点击星星图标即可收藏。'
                          : '请配置您的专属 RSS 链接并填写 API Key 后开始抓取。'}
                      </p>
                    </div>
                </div>
              ) : (
                articles.map((article, index) => (
                  <ArticleCard key={article.id} article={article} index={index} />
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
