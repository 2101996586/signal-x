import { NextResponse } from 'next/server';
import { runFetchCycle } from '@/lib/fetcher';

// 强制动态，防止缓存
export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const newCount = await runFetchCycle();
    return NextResponse.json({ success: true, newArticles: newCount });
  } catch (error) {
    console.error('Fetch API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
