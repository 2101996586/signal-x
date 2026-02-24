"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Clock, Hash, ChevronRight, Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { ScoreBadge } from "./score-badge";
import { ArticleDetailSheet } from "./article-detail-sheet";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface ArticleCardProps {
  article: {
    id: string;
    title: string;
    summary?: string | null;
    source: { name: string };
    publishedAt: Date;
    url: string;
    signals?: {
      totalScore: number;
      contentQuality: number;
      sourceCredibility: number;
      freshness: number;
      aiAnalysis?: string | null;
      keyPoints?: string | null;
      translatedTitle?: string | null; // 新增
    } | null;
    favorites?: any[]; // Prisma relation
  };
  index: number;
}

export function ArticleCard({ article, index }: ArticleCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  
  // 初始状态
  const [isFavorited, setIsFavorited] = useState(
    article.favorites && article.favorites.length > 0
  );

  const points = article.signals?.keyPoints 
    ? JSON.parse(article.signals.keyPoints) 
    : [];

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation(); // 阻止打开 Sheet
    
    // 乐观更新
    const newState = !isFavorited;
    setIsFavorited(newState);

    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId: article.id }),
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success(newState ? "已收藏" : "已取消收藏");
        router.refresh(); // 刷新以更新 Tab 计数等
      } else {
        setIsFavorited(!newState); // 回滚
        toast.error("操作失败");
      }
    } catch (error) {
      setIsFavorited(!newState);
      toast.error("网络错误");
    }
  };

  // 标题逻辑：优先显示中文爆款标题
  const displayTitle = article.signals?.translatedTitle || article.title;
  const subtitle = article.signals?.translatedTitle ? article.title : null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          duration: 0.8, 
          delay: index * 0.1, 
          ease: [0.2, 0.8, 0.2, 1]
        }}
        whileHover={{ 
          scale: 1.01,
          transition: { duration: 0.4, ease: "easeOut" }
        }}
        className="group cursor-pointer relative"
        onClick={() => setIsOpen(true)}
      >
        <Card className="h-full border-border bg-card/50 backdrop-blur-sm transition-colors hover:bg-card/80 hover:border-zinc-300 dark:hover:border-zinc-700">
          <CardHeader className="space-y-4 pb-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="rounded-full border-zinc-200 bg-zinc-50 px-2 py-0 text-zinc-600 font-normal group-hover:bg-zinc-100 transition-colors">
                    {article.source.name}
                  </Badge>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true, locale: zhCN })}
                  </span>
                </div>
                
                {/* 主标题 (中文爆款) */}
                <h3 
                  className="block text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-zinc-900 dark:group-hover:text-zinc-100 leading-snug pr-8"
                >
                  {displayTitle}
                </h3>

                {/* 副标题 (英文原味) */}
                {subtitle && (
                  <p className="text-sm text-muted-foreground font-medium line-clamp-1 pr-8 opacity-80">
                    {subtitle}
                  </p>
                )}
              </div>
              
              {article.signals && (
                <div className="shrink-0 pt-1">
                  <ScoreBadge score={article.signals.totalScore} size="lg" />
                </div>
              )}
            </div>
            
            {/* 收藏按钮 - 绝对定位在右上角 */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-16 h-8 w-8 text-zinc-400 hover:text-amber-400 hover:bg-transparent"
              onClick={handleFavorite}
            >
              <Star className={`h-5 w-5 ${isFavorited ? "fill-amber-400 text-amber-400" : ""}`} />
            </Button>

          </CardHeader>
          
          <CardContent className="space-y-4">
            {article.summary && (
              <p className="text-sm leading-relaxed text-muted-foreground/90 line-clamp-3">
                {article.summary}
              </p>
            )}
            
            {/* 评分详情 - 汉化指标 */}
            {article.signals && (
              <div className="flex flex-wrap gap-4 pt-4 border-t border-border/40">
                <ScoreBadge score={article.signals.contentQuality} label="内容深度" size="sm" className="opacity-70" />
                <ScoreBadge score={article.signals.sourceCredibility} label="信源可信" size="sm" className="opacity-70" />
                <ScoreBadge score={article.signals.freshness} label="时效热度" size="sm" className="opacity-70" />
              </div>
            )}
            
            {/* 底部提示：点击查看详情 */}
            <div className="pt-2 flex items-center text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
              查看 AI 深度分析 <ChevronRight className="ml-1 h-3 w-3" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* 侧边抽屉 */}
      <ArticleDetailSheet 
        isOpen={isOpen} 
        onOpenChange={setIsOpen} 
        article={article} 
      />
    </>
  );
}
