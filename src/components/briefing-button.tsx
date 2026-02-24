"use client";

import { Button } from "@/components/ui/button";
import { Play, Square, Radio } from "lucide-react";
import { useSpeech } from "@/hooks/use-speech";
import { toast } from "sonner";

interface BriefingButtonProps {
  articles: any[];
}

export function BriefingButton({ articles }: BriefingButtonProps) {
  const { speak, stop, isSpeaking } = useSpeech();

  const handlePlayBriefing = () => {
    if (isSpeaking) {
      stop();
      return;
    }

    // 筛选逻辑
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    const topArticles = articles
      .filter(a => new Date(a.publishedAt) > oneDayAgo) // 最近24h
      .filter(a => (a.signals?.totalScore || 0) > 80)   // 高分 (放宽到80)
      .slice(0, 3);                                     // Top 3

    if (topArticles.length === 0) {
      toast.info("今天还没抓到足够惊艳的情报，老板先去喝杯咖啡吧！");
      speak("老板，今天暂时没有高分情报。建议您先去喝杯咖啡，休息一下。");
      return;
    }

    // 生成文案
    let script = "老板，早上好。今天系统为您捕获了 " + topArticles.length + " 条高价值情报。";
    
    topArticles.forEach((article, index) => {
      const title = article.signals?.translatedTitle || article.title;
      const summary = article.signals?.aiAnalysis || article.summary || "暂无摘要";
      // 清理摘要中的 Markdown 和多余符号，只读纯文本
      const cleanSummary = summary.replace(/[#*`]/g, "").substring(0, 100);
      
      script += ` 第${index + 1}条，${title}。AI 简评：${cleanSummary}。`;
    });

    script += " 播报完毕，祝您今天搞钱顺利！";

    toast.success("正在为您播报今日简报...");
    speak(script);
  };

  return (
    <Button 
      variant={isSpeaking ? "destructive" : "default"}
      size="sm" 
      onClick={handlePlayBriefing}
      className={`gap-2 ${isSpeaking ? "animate-pulse" : ""}`}
    >
      {isSpeaking ? (
        <>
          <Square className="h-4 w-4" />
          停止播报
        </>
      ) : (
        <>
          <Radio className="h-4 w-4" />
          播放今日简报
        </>
      )}
    </Button>
  );
}
