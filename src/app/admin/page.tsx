"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function AdminPage() {
  const [focus, setFocus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/config")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setFocus(data.value);
        setLoading(false);
      });
  }, []);

  const handleSaveFocus = async () => {
    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: focus }),
      });
      if (res.ok) {
        toast.success("核心关注点已更新，AI 将立即响应！");
      } else {
        toast.error("保存失败");
      }
    } catch (e) {
      toast.error("网络错误");
    }
  };

  return (
    <div className="container mx-auto max-w-2xl py-20 px-6">
      <h1 className="text-3xl font-bold font-mono mb-8">Boss 控制台</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>AI 焦点指挥官</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            在此输入你当前的绝对核心关注点。系统抓取时，会将此指令强制注入给 DeepSeek，大幅提高相关内容的权重。
          </p>
          <Textarea
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            placeholder="例如：寻找关于 Next.js 15 性能优化的深度实战文章..."
            className="min-h-[120px] font-mono text-sm"
          />
          <Button onClick={handleSaveFocus} disabled={loading}>
            {loading ? "加载中..." : "更新指令"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
