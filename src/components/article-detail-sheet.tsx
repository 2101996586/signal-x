"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ExternalLink, Hash, Clock, Sparkles, Star, Target } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { ScoreBadge } from "./score-badge";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface ArticleDetailSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  article: {
    id: string;
    title: string;
    summary?: string | null;
    url: string;
    publishedAt: Date;
    source: { name: string };
    signals?: {
      totalScore: number;
      contentQuality: number;
      sourceCredibility: number;
      freshness: number;
      aiAnalysis?: string | null;
      keyPoints?: string | null;
    } | null;
    favorites?: any[];
  };
}

export function ArticleDetailSheet({ isOpen, onOpenChange, article }: ArticleDetailSheetProps) {
  const router = useRouter();
  const [isFavorited, setIsFavorited] = useState(false);

  // 同步收藏状态
  useEffect(() => {
    if (isOpen) {
      setIsFavorited(article.favorites && article.favorites.length > 0 ? true : false);
    }
  }, [isOpen, article.favorites]);

  const handleFavorite = async () => {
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
        router.refresh();
      } else {
        setIsFavorited(!newState);
        toast.error("操作失败");
      }
    } catch (error) {
      setIsFavorited(!newState);
      toast.error("网络错误");
    }
  };

  const handleExactMatch = async () => {
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId: article.id, note: "exact_match" }),
      });
      if (res.ok) {
        toast.success("🎯 精准命中！AI 已收到反馈，下次会更懂你。");
        setIsFavorited(true); // 既然精准命中了，肯定是收藏了
        router.refresh();
      } else {
        toast.error("反馈失败");
      }
    } catch (e) {
      toast.error("网络错误");
    }
  };

  // 解析 keyPoints
  let points: string[] = [];
  try {
    points = article.signals?.keyPoints ? JSON.parse(article.signals.keyPoints) : [];
  } catch (e) {
    console.error("Failed to parse keyPoints", e);
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto border-l border-border/40 bg-background/95 backdrop-blur-xl p-0">
        <div className="flex flex-col h-full">
          {/* Header 区域 */}
          <div className="px-8 pt-12 pb-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Badge variant="secondary" className="font-normal bg-zinc-100 text-zinc-600 hover:bg-zinc-200">
                  {article.source.name}
                </Badge>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true, locale: zhCN })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-8 gap-1.5 border-amber-200 text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                  onClick={handleExactMatch}
                >
                  <Target className="h-3.5 w-3.5" />
                  <span className="text-xs">精准命中</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-zinc-400 hover:text-amber-400 hover:bg-transparent"
                  onClick={handleFavorite}
                >
                  <Star className={`h-5 w-5 ${isFavorited ? "fill-amber-400 text-amber-400" : ""}`} />
                </Button>
              </div>
            </div>
            
            <h2 className="text-2xl font-bold tracking-tight leading-tight text-foreground">
              {article.title}
            </h2>

            {/* 总分展示 */}
            {article.signals && (
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 text-2xl font-mono font-bold text-white shadow-sm">
                  {article.signals.totalScore}
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>AI 综合评分</p>
                  <p className="text-xs opacity-70">基于质量、可信度、时效性</p>
                </div>
              </div>
            )}
          </div>

          <div className="h-px bg-border/40 mx-8" />

          {/* 内容区域 */}
          <div className="flex-1 px-8 py-8 space-y-10">
            {article.signals && (
              <>
                {/* 维度分数 */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    维度评分
                  </h3>
                  <div className="grid gap-4">
                    <ScoreRow label="内容深度" score={article.signals.contentQuality} />
                    <ScoreRow label="信源可信" score={article.signals.sourceCredibility} />
                    <ScoreRow label="时效热度" score={article.signals.freshness} />
                  </div>
                </div>

                {/* AI 核心摘要 (Analysis) */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    深度内容提炼
                  </h3>
                  <div className="rounded-xl bg-zinc-50/80 p-6 border border-border/60">
                    <p className="text-base leading-7 text-zinc-800 text-justify">
                      {article.signals.aiAnalysis || "暂无摘要分析..."}
                    </p>
                  </div>
                </div>

                {/* 核心亮点 (Key Points) - 重点展示 */}
                {points.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                      核心技术亮点
                    </h3>
                    <div className="pl-2">
                      <ul className="space-y-3 list-disc list-outside ml-4 marker:text-zinc-400">
                        {points.map((point: string, i: number) => (
                          <li key={i} className="text-base text-zinc-700 pl-1 leading-relaxed">
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* 底部按钮 */}
          <div className="sticky bottom-0 border-t border-border/40 bg-background/80 p-8 backdrop-blur-xl">
            <Button 
              className="w-full h-12 text-base font-medium shadow-none hover:bg-zinc-800 transition-colors" 
              onClick={() => window.open(article.url, '_blank')}
            >
              阅读英文原文
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ScoreRow({ label, score }: { label: string; score: number }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-zinc-600 font-medium">{label}</span>
        <span className="font-mono font-medium text-zinc-900">{score}</span>
      </div>
      <Progress value={score} className="h-1.5 bg-zinc-100" />
    </div>
  );
}
