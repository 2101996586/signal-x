import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { articleId, note } = await request.json(); // 支持 note 参数

    if (!articleId) {
      return NextResponse.json({ success: false, error: 'Missing articleId' }, { status: 400 });
    }

    const userId = "solo-user";

    // 1. Auth Bypass
    let user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      user = await prisma.user.create({
        data: { id: userId, email: "solo@signal-x.local", name: "Solo Hacker" },
      });
    }

    // 2. 检查
    const existing = await prisma.userFavorite.findUnique({
      where: { userId_articleId: { userId, articleId } },
    });

    if (existing) {
      // 如果已经收藏了，更新 note (如果传了 note)
      if (note) {
        await prisma.userFavorite.update({
          where: { id: existing.id },
          data: { note },
        });
        return NextResponse.json({ success: true, isFavorited: true, note });
      }
      
      // 否则取消收藏 (Toggle 逻辑)
      await prisma.userFavorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ success: true, isFavorited: false });
    } else {
      // 新增收藏
      await prisma.userFavorite.create({
        data: { userId, articleId, note },
      });
      return NextResponse.json({ success: true, isFavorited: true, note });
    }
  } catch (error) {
    console.error('Favorite API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
