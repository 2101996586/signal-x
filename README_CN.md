# Signal-X 🚀

Signal-X 是一个 AI 驱动的内容情报平台，旨在过滤噪音并提供高信噪比的信息。它聚合 RSS 源，使用大语言模型（如 DeepSeek、OpenAI）对内容进行评分，并展示精心筛选的“必读”文章。

![Signal-X Demo](public/demo-preview.png)

**当前状态**: 🛠️ 工具箱版 (纯净无预设)

## ✨ 核心特性

*   **RSS 聚合**: 订阅任何 RSS/Atom 源。
*   **AI 评分**: 基于质量、可信度和新鲜度自动分析并评分文章。
*   **噪音过滤**: 默认仅展示评分 >= 80 的文章。
*   **自动摘要**: 为每篇文章生成简洁的摘要和关键要点。
*   **极简 UI**: 无干扰的阅读体验。

## ⚠️ 法律声明与免责条款

1.  **内容来源**：本项目仅提供 RSS 聚合工具框架，**不预设、不提供任何第三方内容**。所有内容均由用户自行配置的 RSS 源提供。
2.  **版权合规**：用户需确保所订阅的 RSS 源允许个人使用或已获得合法授权。本项目不对用户抓取的内容承担任何版权责任。
3.  **AI 处理**：文章摘要、评分由用户自行配置的大语言模型（LLM）生成，**本项目不对 AI 生成内容的准确性、合法性负责**。
4.  **使用限制**：禁止将本工具用于大规模商业爬取、绕过付费墙或侵犯他人知识产权的行为。

**使用本工具即表示您同意自行承担所有因抓取、处理内容而产生的法律责任。**

## 🔒 隐私说明

*   **数据存储**：所有 RSS 内容、用户阅读记录仅存储在**用户本地数据库**（SQLite/PostgreSQL）中，**不上传至任何第三方服务器**。
*   **API 传输**：文章内容仅在进行 AI 摘要和评分时，发送至用户自行配置的大模型服务商（如 DeepSeek/OpenAI）。请参阅相应服务商的隐私政策。

## 🚀 快速开始

### 前置要求

*   Node.js 18+
*   SQLite (默认) 或 PostgreSQL
*   一个 LLM API Key (兼容 DeepSeek 或 OpenAI)

### 安装步骤

1.  **克隆仓库**
    ```bash
    git clone https://github.com/your-username/signal-x.git
    cd signal-x
    ```

2.  **安装依赖**
    ```bash
    npm install
    # 或
    yarn install
    # 或
    pnpm install
    ```

3.  **配置环境变量**
    复制 `.env.example` 为 `.env` 并填写你的信息：
    ```bash
    cp .env.example .env
    ```
    *   `DATABASE_URL`: 你的数据库连接字符串（默认使用本地 SQLite 文件 `file:./dev.db`）。
    *   `DEEPSEEK_API_KEY`: 你的 AI 模型 API Key。
    *   `DEEPSEEK_BASE_URL`: API 基础 URL (默认为 https://api.deepseek.com/v1)。

4.  **数据库设置**
    ```bash
    npx prisma migrate dev
    npx prisma db seed
    ```

5.  **运行开发服务器**
    ```bash
    npm run dev
    ```
    在浏览器中打开 [http://localhost:3000](http://localhost:3000)。

## ⚙️ 个性化定制

### 添加 RSS 源
修改 `prisma/seed.ts` 添加你的初始 RSS 源，或使用 API 动态管理源。

### 修改分类
`src/app/page.tsx` 中的分类仅为示例。你可以自定义 `TAB_LABELS` 和 `getArticles` 逻辑以适应你的特定领域（例如：金融、编程、艺术）。

### 调整 AI 提示词
评分逻辑位于 `src/lib/ai.ts`。你可以微调 `SCORING_PROMPT` 来改变 AI 评估内容的方式。

## 🤝 贡献

欢迎提交 Pull Request！

## 📄 许可证

本项目基于 MIT 许可证开源 - 详情请参阅 [LICENSE](LICENSE) 文件。
