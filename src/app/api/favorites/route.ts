import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { articleId } = await request.json();

    if (!articleId) {
      return NextResponse.json({ success: false, error: 'Missing articleId' }, { status: 400 });
    }

    // 单机版默认用户 ID
    const userId = "solo-user";

    // 1. 确保用户存在 (绕过 Auth 的关键步骤)
    // 尝试查找，如果找不到就创建
    let user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      console.log(`[Auth Bypass] Creating default user: ${userId}`);
      user = await prisma.user.create({
        data: {
          id: userId,
          email: "solo@signal-x.local",
          name: "Solo Hacker",
        },
      });
    }

    // 2. 检查是否已收藏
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
    // 打印更详细的错误信息
    if (error instanceof Error) {
       console.error('Error Details:', error.message);
       console.error('Stack:', error.stack);
    }
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
