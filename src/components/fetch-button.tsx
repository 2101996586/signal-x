"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RefreshCw, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface FetchButtonProps {
  lastFetchedAt?: Date | null;
}

export function FetchButton({ lastFetchedAt }: FetchButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const router = useRouter();

  const handleFetch = async (isAuto = false) => {
    if (isLoading) return;
    setIsLoading(true);
    setProgress(0);
    
    if (!isAuto) {
      // toast.info("正在启动抓取引擎...");
    }

    try {
      // 1. 获取所有源
      setStatusText("正在初始化情报网...");
      const sourcesRes = await fetch("/api/sources");
      const { sources } = await sourcesRes.json();

      if (!sources || sources.length === 0) {
        toast.error("未找到有效的 RSS 源");
        setIsLoading(false);
        return;
      }

      let totalNew = 0;
      let completed = 0;

      // 2. 分步抓取
      for (const source of sources) {
        setStatusText(`正在审阅: ${source.name} (${completed + 1}/${sources.length})`);
        
        try {
          const res = await fetch("/api/fetch", { 
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sourceId: source.id })
          });
          const data = await res.json();
          if (data.success) {
            totalNew += data.newArticles;
          }
        } catch (err) {
          console.error(`Failed to fetch ${source.name}`, err);
        }

        completed++;
        setProgress((completed / sources.length) * 100);
      }

      // 3. 完成
      setStatusText("情报网更新完毕！");
      toast.success(`抓取完成，新增 ${totalNew} 条情报`);
      router.refresh();
      
      // 延迟重置 UI
      setTimeout(() => {
        setIsLoading(false);
        setStatusText("");
        setProgress(0);
      }, 2000);

    } catch (error) {
      toast.error("请求失败");
      setIsLoading(false);
    }
  };

  // 自动补抓逻辑 (8小时)
  useEffect(() => {
    if (!lastFetchedAt) return;
    
    const now = new Date().getTime();
    const last = new Date(lastFetchedAt).getTime();
    const diff = now - last;
    const EIGHT_HOURS = 8 * 60 * 60 * 1000;

    if (diff > EIGHT_HOURS) {
      console.log("[AutoFetch] Last fetch was > 8h ago, triggering fetch...");
      handleFetch(true);
    }
  }, [lastFetchedAt]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-end gap-2 w-48">
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <RefreshCw className="h-3 w-3 animate-spin" />
          {statusText}
        </div>
        <Progress value={progress} className="h-1.5 w-full bg-zinc-100" />
      </div>
    );
  }

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={() => handleFetch(false)}
      className="gap-2"
    >
      <RefreshCw className="h-4 w-4" />
      抓取情报
    </Button>
  );
}
