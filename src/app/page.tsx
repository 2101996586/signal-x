import { prisma } from "@/lib/prisma";
import { ArticleCard } from "@/components/article-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

// 强制动态渲染，保证获取最新数据
export const dynamic = 'force-dynamic';

async function getArticles(sourceType?: string) {
  const where = sourceType && sourceType !== 'ALL' ? { source: { type: sourceType } } : {};
  
  return prisma.article.findMany({
    where,
    include: {
      source: true,
      signals: true,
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
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: { source?: string };
}) {
  const currentSource = searchParams.source || 'ALL';
  const articles = await getArticles(currentSource);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-6 py-20 md:px-8">
        {/* 极简 Header */}
        <div className="mb-16 space-y-4">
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

        {/* 标签页 */}
        <Tabs defaultValue="ALL" className="w-full">
          <div className="mb-8 flex items-center justify-between">
            <TabsList className="h-9 bg-zinc-100/50 p-1">
              {['ALL', 'HACKER_NEWS', 'GITHUB', 'DEV_TO'].map((tab) => (
                <TabsTrigger 
                  key={tab} 
                  value={tab}
                  className="rounded-sm px-4 py-1 text-xs font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <a href={`/?source=${tab}`}>{TAB_LABELS[tab] || tab}</a>
                </TabsTrigger>
              ))}
            </TabsList>
            
            <span className="hidden text-xs font-mono text-zinc-400 sm:inline-block">
              {articles.length} 条信号
            </span>
          </div>

          <TabsContent value="ALL" className="mt-0">
            <div className="grid gap-6">
              {articles.length === 0 ? (
                <div className="py-20 text-center text-muted-foreground">
                  <p>暂无信号。</p>
                  <p className="text-sm mt-2">请运行抓取任务开始使用。</p>
                </div>
              ) : (
                articles.map((article, index) => (
                  <ArticleCard key={article.id} article={article} index={index} />
                ))
              )}
            </div>
          </TabsContent>
          
          {/* 其他 TabsContent 可以复用或单独处理，这里简单处理 */}
          {['HACKER_NEWS', 'GITHUB', 'DEV_TO'].map((tab) => (
             <TabsContent key={tab} value={tab} className="mt-0">
               {currentSource === tab && (
                 <div className="grid gap-6">
                   {articles.map((article, index) => (
                     <ArticleCard key={article.id} article={article} index={index} />
                   ))}
                 </div>
               )}
             </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
