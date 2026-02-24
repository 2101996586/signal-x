import { NextResponse } from 'next/server';
import { runFetchCycle } from '@/lib/fetcher';

// 强制动态，防止缓存
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    // 尝试解析 body，如果失败（比如没传 body）则全量抓取
    let sourceId = undefined;
    try {
      const body = await request.json();
      sourceId = body.sourceId;
    } catch (e) {
      // ignore
    }

    const newCount = await runFetchCycle(sourceId);
    return NextResponse.json({ success: true, newArticles: newCount });
  } catch (error) {
    console.error('Fetch API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
