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
    } else if (sourceType === 'GEEK_AI') {
      // 极客与 AI
      where = {
        source: {
          type: { in: ['AI_LLM', 'TECH_NEWS', 'DEV_TRENDS', 'DEV_COMMUNITY'] }
        }
      };
    } else if (sourceType === 'MONEY_BIZ') {
      // 搞钱与商业
      where = {
        source: {
          type: { in: ['PRODUCT_GROWTH', 'CRYPTO_FINANCE', 'MARKETING_BIZ'] }
        }
      };
    } else if (sourceType === 'PSYCHOLOGY') {
      // 深度心理学
      where = {
        source: {
          type: { in: ['PSYCHOLOGY', 'THINKING_LEARNING'] }
        }
      };
    } else if (sourceType === 'CREATIVE') {
      // 视觉神作
      where = {
        source: {
          type: { in: ['GAME_ART', 'PHOTOGRAPHY'] }
        }
      };
    } else {
      where = { source: { type: sourceType } };
    }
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
  GEEK_AI: '🤖 极客与 AI',
  MONEY_BIZ: '💰 搞钱与商业',
  PSYCHOLOGY: '🧠 深度心理学',
  CREATIVE: '🎨 视觉神作 (92+)',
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
                拒绝噪音，只看信号 (Quality &gt; 92 for Creative)
              </span>
            </p>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <FetchButton lastFetchedAt={lastUpdate?.lastFetchedAt} />
          </div>
        </div>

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
                  {currentSource === 'CREATIVE' ? (
                    <div className="space-y-4 max-w-md mx-auto">
                      <div className="mx-auto h-12 w-12 rounded-full bg-zinc-100 flex items-center justify-center">
                        <Sparkles className="h-6 w-6 text-zinc-400" />
                      </div>
                      <h3 className="text-lg font-medium text-foreground">AI 正在全网蹲守神作</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        宁缺毋滥。只有评分超过 92 分的视觉创意内容才有资格出现在这里。<br/>
                        请耐心等待，或者先去看看别的分类。
                      </p>
                    </div>
                  ) : (
                    <div className="text-muted-foreground">
                      <p>暂无信号。</p>
                      <p className="text-sm mt-2">
                        {currentSource === 'MY_FAVORITES' 
                          ? '点击星星图标即可收藏。'
                          : '请尝试点击右上角“抓取情报”按钮。'}
                      </p>
                    </div>
                  )}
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
