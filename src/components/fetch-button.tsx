"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface FetchButtonProps {
  lastFetchedAt?: Date | null;
}

export function FetchButton({ lastFetchedAt }: FetchButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleFetch = async (isAuto = false) => {
    if (isLoading) return;
    setIsLoading(true);
    
    if (!isAuto) {
      toast.info("正在启动抓取引擎...");
    }

    try {
      const res = await fetch("/api/fetch", { method: "POST" });
      const data = await res.json();

      if (data.success) {
        toast.success(`抓取完成，新增 ${data.newArticles} 条情报`);
        router.refresh(); // 刷新服务端数据
      } else {
        toast.error("抓取失败，请检查日志");
      }
    } catch (error) {
      toast.error("请求失败");
    } finally {
      setIsLoading(false);
    }
  };

  // 自动补抓逻辑 (8小时 = 8 * 60 * 60 * 1000 ms)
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

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={() => handleFetch(false)}
      disabled={isLoading}
      className="gap-2"
    >
      <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
      {isLoading ? "抓取中..." : "抓取情报"}
    </Button>
  );
}
