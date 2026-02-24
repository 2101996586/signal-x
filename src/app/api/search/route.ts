import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    // 降级查询：放弃 JSON 字段匹配，仅匹配纯文本
    const articles = await prisma.article.findMany({
      where: {
        OR: [
          // 1. 标题匹配
          { title: { contains: q } },
          // 2. 内容/摘要匹配 (如果 content 字段有值)
          { summary: { contains: q } },
          { content: { contains: q } },
        ]
      },
      include: {
        source: true,
        signals: true,
        favorites: true,
      },
      orderBy: {
        signals: {
          totalScore: 'desc', // 按质量降序
        },
      },
      take: 10, // Top 10
    });

    return NextResponse.json({ results: articles });
  } catch (error) {
    console.error("[Search API 崩溃]", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
