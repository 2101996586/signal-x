import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { ai } from '../src/lib/ai';

async function main() {
  console.log('🧠 AI Reflection: Analyzing user preferences...');

  // 1. 获取最近的精准命中数据
  const matches = await prisma.userFavorite.findMany({
    where: { note: 'exact_match' },
    include: { article: true },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  if (matches.length === 0) {
    console.log('No exact matches found. Skipping reflection.');
    return;
  }

  console.log(`Found ${matches.length} exact matches. Analyzing...`);

  const articlesText = matches.map((m, i) => 
    `${i+1}. 《${m.article.title}》\n摘要：${m.article.signals?.aiAnalysis || m.article.summary || '无'}`
  ).join('\n\n');

  // 2. 发送给 AI
  const prompt = `这是老板最近深度赞赏（精准命中）的情报列表。请深度剖析老板本周的隐性偏好变化，总结出一段 50 字以内的【最新核心关注点】。
  
  你的输出将直接作为下一轮抓取的最高优先级指令，请务必精准、具体。不要废话，直接输出核心关注点描述。

  ${articlesText}`;

  const completion = await ai.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'deepseek-chat',
  });

  const newFocus = completion.choices[0].message.content?.trim();

  if (!newFocus) {
    console.error('AI returned empty response.');
    return;
  }

  console.log(`\n✨ New Focus Discovered: ${newFocus}`);

  // 3. 更新系统配置
  await prisma.systemConfig.upsert({
    where: { key: 'user_current_focus' },
    update: { value: newFocus },
    create: { key: 'user_current_focus', value: newFocus },
  });

  console.log('✅ System config updated. AI is now aligned with your new focus.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
