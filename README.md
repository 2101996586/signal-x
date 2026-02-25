# Signal-X (Phase 3)

**AI 驱动的跨界情报中心，专为超级产品经理打造。**

Signal-X 是一个智能 RSS 聚合与分析引擎，它不仅仅是抓取信息，更致力于使用 AI（DeepSeek/LLM）对海量信息进行**严苛的质量评分、降噪和深度分析**，最终只呈现真正具有高信号价值的内容。

## 🔥 Phase 3 核心特性

*   **🛡️ 严苛评分模式 (Strict Scoring Mode)**
    *   **基准分 60 分**（拒绝通货膨胀）。
    *   **一票否决**：SEO 水文、公关通稿、链接聚合直接打入低分冷宫。
    *   **神作门槛**：90+ 分仅保留给教科书级的干货（逆向工程、深度推导、内幕信息）。
    *   **AI 人设**：刻薄、挑剔、极难取悦的高级技术编辑。

*   **⚡ 智能抓取与反爬 (Smart Fetcher)**
    *   **顶级伪装**：注入真实浏览器 User-Agent，规避 WAF 拦截。
    *   **智能超时**：15秒快速超时，防止队列阻塞。
    *   **显眼报错**：终端红色高亮显示抓取失败详情。

*   **👁️ 纯净前端 (Noise-Free UI)**
    *   **80分闸门**：前端强制过滤，**只展示 Total Score >= 80 的文章**。
    *   **每日精华 (Daily Essence)**：首页置顶展示当日分数 Top 10 的神作，金边流光特效加持。
    *   **全新分类体系**：
        *   🤖 **极客与 AI (GEEK_AI)**: AI, Tech News, Dev Trends
        *   💰 **搞钱与商业 (MONEY_BIZ)**: Product, Crypto, Marketing
        *   🧠 **深度心理学 (PSYCHOLOGY)**: Psychology, Thinking
        *   🎨 **视觉神作 (CREATIVE)**: Game Art, Photography

## 🛠️ 技术栈

*   **Framework**: Next.js 15 (App Router)
*   **Database**: SQLite (Local)
*   **ORM**: Prisma
*   **AI**: OpenAI SDK compatible (DeepSeek V3/R1)
*   **UI**: Tailwind CSS, Shadcn/ui

## 🚀 快速开始

### 1. 环境准备
确保已安装 Node.js (v18+) 和 Git。

### 2. 安装依赖
```bash
npm install
# 或者
pnpm install
```

### 3. 配置环境变量
复制 `.env.example` 到 `.env` 并填入你的 API Key：
```env
DATABASE_URL="file:./dev.db"
DEEPSEEK_API_KEY="sk-..."
DEEPSEEK_BASE_URL="https://api.deepseek.com/v1"
HTTPS_PROXY="http://127.0.0.1:7890" # 可选，用于抓取被墙的源
```

### 4. 数据库初始化
```bash
# 生成 Prisma Client
npx prisma generate

# 迁移数据库结构
npx prisma migrate dev

# 种子数据填充 (16 个顶级信源)
npx tsx prisma/seed.ts
```

### 5. 启动开发服务器
```bash
npm run dev
```
访问 `http://localhost:3000` 即可看到 Signal-X 界面。

## 🤖 常用指令

### 抓取并打分 (核心)
```bash
# 运行一次完整的抓取循环
npx tsx scripts/fetch.ts
```

### 重置分数 (慎用)
```bash
# 清空所有文章，强制重新抓取和打分
npx tsx scripts/reset-scores.ts
```

### 数据库管理
```bash
# 打开 Prisma Studio 可视化管理数据
npx prisma studio
```

## 📚 顶级信源列表 (精选 16)

| Name | Type | Description |
| :--- | :--- | :--- |
| **Simon Willison** | AI_LLM | AI Engineering Patterns |
| **Hugging Face** | AI_LLM | Open Source AI Models |
| **Lenny's Newsletter** | PRODUCT_GROWTH | Product Management Bible |
| **Stratechery** | MARKETING_BIZ | Tech Strategy Analysis |
| **Wait But Why** | THINKING_LEARNING | Deep Dive into Everything |
| **Game Developer** | GAME_ART | Hardcore Game Dev |
| **International Psychoanalysis** | PSYCHOLOGY | Deep Human Psyche |
| ...以及更多 | | |

---

**Signal-X: Signal over Noise.**
