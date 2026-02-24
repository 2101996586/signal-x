# Signal-X (Solo Edition) 🚀

> **AI 驱动的极客资讯聚合器，专为独立开发者打造。**  
> 拒绝噪音，只看信号。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![DeepSeek](https://img.shields.io/badge/AI-DeepSeek-blueviolet)

Signal-X 是一个运行在你本地的、完全私有的技术情报中心。它自动从 Hacker News、GitHub Trending 等源抓取内容，利用 **DeepSeek** 大模型进行“毒舌”点评和打分，帮你过滤掉 90% 的低质量水文，只保留真正的技术干货。

## ✨ 核心亮点

*   **🤖 毒舌 AI 点评**：DeepSeek 化身犀利极客，拒绝废话，一针见血地指出项目优缺点。
*   **📉 智能降噪**：基于内容质量、信源可信度、时效性三维打分，低分内容自动沉底。
*   **⚡️ 极简高知 UI**：苹果风设计，侧边抽屉式阅读体验，无广告，无干扰。
*   **🔄 自动补抓**：内置智能调度，超过 8 小时未访问自动后台补抓，不错过任何情报。
*   **🔒 本地优先**：数据存储在本地 SQLite，隐私绝对安全，无需服务器。

## 🛠️ 技术栈

*   **框架**: Next.js 15 (App Router)
*   **AI**: DeepSeek V3 / R1 (via OpenAI SDK)
*   **数据库**: SQLite + Prisma ORM
*   **UI**: Tailwind CSS + Shadcn UI + Framer Motion
*   **工具**: RSS Parser + Node-Cron

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/your-username/signal-x.git
cd signal-x
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

填入你的 DeepSeek API Key：

```env
DATABASE_URL="file:./dev.db"
DEEPSEEK_API_KEY="sk-your-api-key-here"
DEEPSEEK_BASE_URL="https://api.deepseek.com/v1"
# 如果你需要代理才能访问 GitHub/HackerNews
HTTPS_PROXY="http://127.0.0.1:7890"
```

### 4. 初始化数据库

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 5. 启动服务

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 即可体验。

## 📖 使用指南

1.  **首次使用**：点击右上角的 **“抓取情报”** 按钮，系统会开始第一次全量抓取。
2.  **阅读**：点击文章卡片，侧边栏会滑出 AI 生成的 **中文深度摘要** 和 **核心亮点**。
3.  **收藏**：点击卡片右上角的星标 ⭐️，文章会自动归档到 **“我的收藏”** Tab。
4.  **自动更新**：你不需要一直开着后台。每次打开页面，系统会自动检查上次更新时间，如果太久没更新，会自动触发后台抓取。

## 🤝 贡献

欢迎提交 PR！如果你有更好的 Prompt 调教技巧，或者想添加新的数据源，请随时 Fork。

## 📄 许可证

MIT License.
