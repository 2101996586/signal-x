import 'dotenv/config';
import { runFetchCycle } from '../src/lib/fetcher';
import { prisma } from '../src/lib/prisma';

// 主入口 - 仅保留手动触发
if (require.main === module) {
  runFetchCycle()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
}
