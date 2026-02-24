"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Clock, Hash } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { ScoreBadge } from "./score-badge";

// 模拟数据接口，后续会替换为 Prisma 类型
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
      keyPoints?: string | null; // JSON string
    } | null;
  };
  index: number;
}

export function ArticleCard({ article, index }: ArticleCardProps) {
  const points = article.signals?.keyPoints 
    ? JSON.parse(article.signals.keyPoints) 
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.8, 
        delay: index * 0.1, 
        ease: [0.2, 0.8, 0.2, 1] // 极度丝滑的 cubic-bezier
      }}
      whileHover={{ 
        scale: 1.01,
        transition: { duration: 0.4, ease: "easeOut" }
      }}
      className="group"
    >
      <Card className="h-full border-border bg-card/50 backdrop-blur-sm transition-colors hover:bg-card/80 hover:border-zinc-300 dark:hover:border-zinc-700">
        <CardHeader className="space-y-4 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline" className="rounded-full border-zinc-200 bg-zinc-50 px-2 py-0 text-zinc-600 font-normal hover:bg-zinc-100">
                  {article.source.name}
                </Badge>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true, locale: zhCN })}
                </span>
              </div>
              <a 
                href={article.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="block text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-zinc-900 dark:group-hover:text-zinc-100"
              >
                {article.title}
                <ExternalLink className="ml-2 inline-block h-4 w-4 opacity-0 transition-opacity group-hover:opacity-50" />
              </a>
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
            <p className="text-sm leading-relaxed text-muted-foreground/90">
              {article.summary}
            </p>
          )}
          
          {/* 评分详情 - 汉化指标 */}
          {article.signals && (
            <div className="flex flex-wrap gap-4 pt-2 border-t border-border/40">
              <ScoreBadge score={article.signals.contentQuality} label="内容深度" size="sm" className="opacity-70" />
              <ScoreBadge score={article.signals.sourceCredibility} label="信源可信" size="sm" className="opacity-70" />
              <ScoreBadge score={article.signals.freshness} label="时效热度" size="sm" className="opacity-70" />
            </div>
          )}

          {points.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {points.map((point: string, i: number) => (
                <span key={i} className="inline-flex items-center rounded-sm bg-zinc-100 px-2 py-1 text-xs text-zinc-600 font-medium">
                  <Hash className="mr-1 h-3 w-3 text-zinc-400" />
                  {point}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
