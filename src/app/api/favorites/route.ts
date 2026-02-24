import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { articleId } = await request.json();

    if (!articleId) {
      return NextResponse.json({ success: false, error: 'Missing articleId' }, { status: 400 });
    }

    // 检查是否已收藏 (假设单用户，userId 硬编码为 "solo-user")
    const userId = "solo-user";

    const existing = await prisma.userFavorite.findUnique({
      where: {
        userId_articleId: {
          userId,
          articleId,
        },
      },
    });

    if (existing) {
      // 取消收藏
      await prisma.userFavorite.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({ success: true, isFavorited: false });
    } else {
      // 添加收藏
      await prisma.userFavorite.create({
        data: {
          userId,
          articleId,
        },
      });
      return NextResponse.json({ success: true, isFavorited: true });
    }
  } catch (error) {
    console.error('Favorite API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
