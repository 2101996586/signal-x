import { cn } from "@/lib/utils";

interface ScoreBadgeProps {
  score: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ScoreBadge({ score, label, size = "md", className }: ScoreBadgeProps) {
  // 评分颜色逻辑：极简风格不使用红绿灯色，而是使用深浅灰度或极淡的单色
  // 这里我们保持黑白灰的高级感，仅用透明度区分
  
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className={cn(
          "flex items-center justify-center rounded-md border border-border bg-zinc-50 font-mono font-bold text-zinc-900",
          size === "sm" && "h-6 w-8 text-xs",
          size === "md" && "h-8 w-10 text-sm",
          size === "lg" && "h-10 w-12 text-base"
        )}
      >
        {score}
      </div>
      {label && (
        <span className="text-xs font-medium text-muted-foreground tracking-wide uppercase">
          {label}
        </span>
      )}
    </div>
  );
}
