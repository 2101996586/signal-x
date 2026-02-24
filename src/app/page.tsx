import { prisma } from "@/lib/prisma";
import { ArticleCard } from "@/components/article-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { FetchButton } from "@/components/fetch-button";

// 强制动态渲染，保证获取最新数据，击穿缓存
export const dynamic = 'force-dynamic';

async function getArticles(sourceType?: string) {
  let where: any = {};

  // 构建过滤条件
  if (sourceType && sourceType !== 'ALL') {
    if (sourceType === 'DEV_TO') {
      where = {
        source: {
          type: { in: ['DEV_TO', 'LOBSTERS'] }
        }
      };
    } else if (sourceType === 'MY_FAVORITES') {
      // 收藏夹过滤逻辑
      where = {
        favorites: {
          some: {} // 只要有收藏记录就算 (目前是单用户，所以这就够了)
        }
      };
    } else {
      where = {
        source: {
          type: sourceType
        }
      };
    }
  }
  
  return prisma.article.findMany({
    where,
    include: {
      source: true,
      signals: true,
      favorites: true, // 包含收藏状态，供前端判断
    },
    orderBy: {
      signals: {
        totalScore: 'desc',
      },
    },
    take: 50,
  });
}

const TAB_LABELS: Record<string, string> = {
  ALL: '全部',
  HACKER_NEWS: '极客新闻',
  GITHUB: '开源趋势',
  DEV_TO: '开发者社区',
  MY_FAVORITES: '我的收藏',
};

// Next.js 15+ searchParams 是 Promise
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // 必须 await searchParams 才能获取参数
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
      <div className="mx-auto max-w-4xl px-6 py-20 md:px-8">
        {/* 极简 Header */}
        <div className="mb-16 flex items-start justify-between">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Signal-X
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground leading-relaxed">
              AI 驱动的极客资讯聚合器，专为独立开发者打造。
              <span className="block mt-1 text-sm font-mono text-zinc-400">
                拒绝噪音，只看信号。
              </span>
            </p>
          </div>
          <FetchButton lastFetchedAt={lastUpdate?.lastFetchedAt} />
        </div>

        {/* 标签页 - 使用 value 控制选中状态，修复闪退问题 */}
        <Tabs value={currentSource} className="w-full">
          <div className="mb-8 flex items-center justify-between">
            <TabsList className="h-9 bg-zinc-100/50 p-1">
              {['ALL', 'HACKER_NEWS', 'GITHUB', 'DEV_TO', 'MY_FAVORITES'].map((tab) => (
                <TabsTrigger 
                  key={tab} 
                  value={tab}
                  className="rounded-sm px-4 py-1 text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm"
                  asChild
                >
                  <Link href={`/?source=${tab}`} replace>
                    {TAB_LABELS[tab] || tab}
                  </Link>
                </TabsTrigger>
              ))}
            </TabsList>
            
            <span className="hidden text-xs font-mono text-zinc-400 sm:inline-block">
              {articles.length} 条信号
            </span>
          </div>

          {/* 内容区域 */}
          <TabsContent value={currentSource} className="mt-0 focus-visible:outline-none focus-visible:ring-0">
            <div className="grid gap-6">
              {articles.length === 0 ? (
                <div className="py-20 text-center text-muted-foreground">
                  <p>暂无信号。</p>
                  <p className="text-sm mt-2">
                    {currentSource === 'MY_FAVORITES' 
                      ? '暂无收藏内容。点击星星图标即可收藏。'
                      : '该分类下暂无内容。'}
                  </p>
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
