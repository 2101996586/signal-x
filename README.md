# Signal-X 🚀

Signal-X is an AI-powered content intelligence platform designed to filter noise and deliver high-signal information. It aggregates RSS feeds, scores content using LLMs (e.g., DeepSeek, OpenAI), and presents a curated feed of "must-read" articles.

![Signal-X Demo](public/demo-preview.png)

**Status**: 🛠️ Toolkit Edition (Pure & Clean)

## ✨ Key Features

*   **RSS Aggregation**: Subscribe to any RSS/Atom feed.
*   **AI Scoring**: Automatically analyzes and scores articles based on quality, credibility, and freshness.
*   **Noise Filtering**: By default, only articles with a score >= 80 are shown.
*   **Auto-Summarization**: Generates concise summaries and key takeaways for every article.
*   **Clean UI**: A distraction-free reading experience.

## 🚀 Getting Started

### Prerequisites

*   Node.js 18+
*   PostgreSQL (or a compatible SQL database)
*   An LLM API Key (DeepSeek or OpenAI compatible)

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/signal-x.git
    cd signal-x
    ```

2.  **Install dependencies**
    ```bash
    npm install
    # or
    yarn install
    # or
    pnpm install
    ```

3.  **Configure Environment Variables**
    Copy `.env.example` to `.env` and fill in your details:
    ```bash
    cp .env.example .env
    ```
    *   `DATABASE_URL`: Your PostgreSQL connection string.
    *   `DEEPSEEK_API_KEY`: Your AI model API key.
    *   `DEEPSEEK_BASE_URL`: API Base URL (default: https://api.deepseek.com/v1).

4.  **Database Setup**
    ```bash
    npx prisma migrate dev
    npx prisma db seed
    ```

5.  **Run the Development Server**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) with your browser.

## ⚙️ Customization

### Adding RSS Sources
Modify `prisma/seed.ts` to add your initial RSS feeds, or use the API to manage sources dynamically.

### Modifying Categories
The categories in `src/app/page.tsx` are examples. You can customize the `TAB_LABELS` and `getArticles` logic to fit your specific domain (e.g., Finance, Coding, Art).

### Adjusting AI Prompts
The scoring logic is located in `src/lib/ai.ts`. You can tweak the `SCORING_PROMPT` to change how the AI evaluates content.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
