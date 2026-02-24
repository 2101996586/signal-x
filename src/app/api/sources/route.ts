import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const sources = await prisma.rssSource.findMany({
      where: { isActive: true },
      select: { id: true, name: true, type: true, url: true },
      orderBy: { type: 'asc' }
    });
    return NextResponse.json({ success: true, sources });
  } catch (error) {
    console.error('Sources API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
