import 'dotenv/config';
import cron from 'node-cron';
import { runFetchCycle } from '../src/lib/fetcher';
import { prisma } from '../src/lib/prisma';

const CRON_SCHEDULE = '0 * * * *';

// 主入口
if (require.main === module) {
  if (process.argv.includes('--cron')) {
    console.log(`[Scheduler] Starting cron job with schedule: ${CRON_SCHEDULE}`);
    runFetchCycle();
    cron.schedule(CRON_SCHEDULE, runFetchCycle);
  } else {
    runFetchCycle()
      .catch(console.error)
      .finally(() => prisma.$disconnect());
  }
}
