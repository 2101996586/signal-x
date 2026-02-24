import { prisma } from '../src/lib/prisma';

async function main() {
  console.log('🚨 正在执行强制重置操作...');
  
  // 1. 清空文章数据 (级联删除 signals, user_read_history 等)
  const deleted = await prisma.article.deleteMany({});
  console.log(`✅ 已删除 ${deleted.count} 篇文章及其关联数据。`);

  // 2. 重置源状态
  await prisma.rssSource.updateMany({
    data: { lastFetchedAt: null }
  });
  console.log('✅ 已重置所有 RSS 源的抓取时间。');

  console.log('✨ 数据库已净化，准备重新抓取。');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
