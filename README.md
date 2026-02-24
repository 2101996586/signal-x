# Signal-X (Solo Edition) 🚀

> **AI-driven geek news aggregator for independent developers.**  
> No noise. Just signals.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![DeepSeek](https://img.shields.io/badge/AI-DeepSeek-blueviolet)

Signal-X is a local, private tech intelligence center. It scrapes content from Hacker News, GitHub Trending, and other sources, using **DeepSeek** AI to provide "sharp-tongued" reviews and scoring, filtering out 90% of low-quality fluff and keeping only the real technical gems.

## ✨ Core Features

*   **🤖 Sharp-Tongued AI Reviews**: DeepSeek acts as a savvy geek, cutting through the fluff and pinpointing the pros and cons of projects.
*   **📉 Intelligent Noise Reduction**: 3-dimensional scoring based on content quality, source credibility, and freshness. Low-score content sinks to the bottom.
*   **⚡️ Minimalist Geek UI**: Apple-style design, side-drawer reading experience, no ads, no distractions.
*   **🔄 Auto Catch-up**: Built-in intelligent scheduling automatically fetches in the background if not visited for over 8 hours. Never miss a signal.
*   **🔒 Local First**: Data stored in local SQLite, absolute privacy, no server required.

## 🛠️ Tech Stack

*   **Framework**: Next.js 15 (App Router)
*   **AI**: DeepSeek V3 / R1 (via OpenAI SDK)
*   **Database**: SQLite + Prisma ORM
*   **UI**: Tailwind CSS + Shadcn UI + Framer Motion
*   **Tools**: RSS Parser + Node-Cron

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/signal-x.git
cd signal-x
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your DeepSeek API Key:

```env
DATABASE_URL="file:./dev.db"
DEEPSEEK_API_KEY="sk-your-api-key-here"
DEEPSEEK_BASE_URL="https://api.deepseek.com/v1"
# If you need a proxy to access GitHub/HackerNews
HTTPS_PROXY="http://127.0.0.1:7890"
```

### 4. Initialize Database

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 5. Start the Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to experience it.

## 📖 User Guide

1.  **First Use**: Click the **"Fetch Signals"** button in the top right corner to start the first full scrape.
2.  **Read**: Click on an article card, and a sidebar will slide out with AI-generated **Chinese Deep Summary** and **Key Highlights**.
3.  **Favorite**: Click the star icon ⭐️ in the top right corner of the card, and the article will be automatically archived to the **"My Favorites"** Tab.
4.  **Auto Update**: You don't need to keep the background running. Every time you open the page, the system automatically checks the last update time and triggers a background fetch if it hasn't been updated for a long time.

## 🤝 Contribution

PRs are welcome! If you have better Prompt tuning skills or want to add new data sources, feel free to Fork.

## 📄 License

MIT License.
