"use client";

import * as React from "react";
import {
  Calculator,
  Calendar,
  CreditCard,
  Settings,
  Smile,
  User,
  Search,
  Command,
  FileText,
  Sparkles,
  Hash,
  CornerDownLeft
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { ArticleDetailSheet } from "@/components/article-detail-sheet";
import { ScoreBadge } from "@/components/score-badge";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";

export function GlobalSearch() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  
  // 详情页状态
  const [selectedArticle, setSelectedArticle] = React.useState<any | null>(null);
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  // 防抖查询
  React.useEffect(() => {
    const fetchResults = async () => {
      if (!query || query.length < 2) {
        setResults([]);
        return;
      }
      
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (res.ok) {
           setResults(data.results || []);
        } else {
           setResults([]);
           setError("搜索出错了，请稍后再试");
        }
      } catch (error) {
        console.error("Search error:", error);
        setError("网络连接失败");
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchResults, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // 快捷键监听
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSelect = (article: any) => {
    setSelectedArticle(article);
    setOpen(false); // 关闭搜索框
    setIsSheetOpen(true); // 打开详情页
  };

  return (
    <>
      <CommandDialog open={open} onOpenChange={setOpen} commandProps={{ shouldFilter: false }}>
        <CommandInput 
          placeholder="搜索全库情报... (支持中文/英文/AI摘要)" 
          value={query}
          onValueChange={setQuery}
        />
        <CommandList className="max-h-[60vh] overflow-y-auto custom-scrollbar">
          {loading && (
             <div className="flex items-center justify-center py-6 text-muted-foreground gap-2">
                 <Sparkles className="h-4 w-4 animate-spin text-amber-500" />
                 <span>正在翻箱倒柜...</span>
             </div>
          )}
          
          {!loading && !error && results.length === 0 && (
            <CommandEmpty>
              {query.length > 0 ? "什么都没搜到，换个词试试？" : "输入关键词开始搜索..."}
            </CommandEmpty>
          )}

          {!loading && error && (
            <div className="py-6 text-center text-sm text-red-500">
               {error}
            </div>
          )}

          {!loading && results.length > 0 && (
            <CommandGroup heading="最佳匹配信号">
              {results.map((article) => (
                <CommandItem
                  key={article.id}
                  value={article.id} // 使用 ID 作为 value，因为我们禁用了 filtering，value 不再用于匹配
                  onSelect={() => handleSelect(article)}
                  className="cursor-pointer aria-selected:bg-zinc-100/80 dark:aria-selected:bg-zinc-800/50 py-3 px-4 rounded-md mb-1 transition-colors flex items-center gap-3"
                >
                    {/* 分数徽章 */}
                    <div className="shrink-0 flex flex-col items-center justify-center w-10 h-10 rounded-lg bg-zinc-50 border border-zinc-200">
                      <span className={`text-sm font-mono font-bold ${
                        (article.signals?.totalScore || 0) >= 90 ? "text-amber-600" : "text-zinc-700"
                      }`}>
                        {article.signals?.totalScore || 0}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      {/* 标题 */}
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate text-foreground">
                          {article.signals?.translatedTitle || article.title}
                        </span>
                        {article.signals?.translatedTitle && (
                          <span className="text-xs text-muted-foreground truncate opacity-60 max-w-[120px]">
                            {article.title}
                          </span>
                        )}
                      </div>
                      
                      {/* 元信息 */}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-600">
                          {article.source.name}
                        </span>
                        <span>•</span>
                        <span>{formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true, locale: zhCN })}</span>
                      </div>
                    </div>

                    {/* 回车提示 */}
                    <div className="ml-auto hidden sm:flex items-center text-xs text-muted-foreground/50">
                       <CornerDownLeft className="h-3.5 w-3.5" />
                    </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>

      {/* 全局挂载的详情页抽屉 */}
      {selectedArticle && (
        <ArticleDetailSheet
          isOpen={isSheetOpen}
          onOpenChange={setIsSheetOpen}
          article={selectedArticle}
        />
      )}
    </>
  );
}
