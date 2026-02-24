import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = await prisma.systemConfig.findUnique({
      where: { key: 'user_current_focus' }
    });
    return NextResponse.json({ success: true, value: config?.value || '' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch config' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { value } = await request.json();
    await prisma.systemConfig.upsert({
      where: { key: 'user_current_focus' },
      update: { value },
      create: { key: 'user_current_focus', value },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update config' }, { status: 500 });
  }
}
