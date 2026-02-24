"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Clock, Hash, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { ScoreBadge } from "./score-badge";
import { ArticleDetailSheet } from "./article-detail-sheet";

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
      keyPoints?: string | null; // JSON string
    } | null;
  };
  index: number;
}

export function ArticleCard({ article, index }: ArticleCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const points = article.signals?.keyPoints 
    ? JSON.parse(article.signals.keyPoints) 
    : [];

  // 解析 keyPoints，如果解析失败（可能是中文逗号分隔），尝试按换行或逗号分割
  let displayPoints = [];
  try {
    displayPoints = JSON.parse(article.signals?.keyPoints || "[]");
  } catch (e) {
    // 兼容旧数据或非 JSON 格式
    displayPoints = [];
  }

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
        className="group cursor-pointer"
        onClick={() => setIsOpen(true)}
      >
        <Card className="h-full border-border bg-card/50 backdrop-blur-sm transition-colors hover:bg-card/80 hover:border-zinc-300 dark:hover:border-zinc-700">
          <CardHeader className="space-y-4 pb-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="rounded-full border-zinc-200 bg-zinc-50 px-2 py-0 text-zinc-600 font-normal group-hover:bg-zinc-100 transition-colors">
                    {article.source.name}
                  </Badge>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true, locale: zhCN })}
                  </span>
                </div>
                <h3 
                  className="block text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-zinc-900 dark:group-hover:text-zinc-100 leading-tight"
                >
                  {article.title}
                </h3>
              </div>
              
              {article.signals && (
                <div className="shrink-0">
                  <ScoreBadge score={article.signals.totalScore} size="lg" />
                </div>
              )}
            </div>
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
