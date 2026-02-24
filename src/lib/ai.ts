import OpenAI from 'openai';

// 初始化 DeepSeek 客户端 (兼容 OpenAI SDK)
export const ai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || 'sk-placeholder',
  baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
});

export const SCORING_MODEL = 'deepseek-chat';

export interface ScoringResult {
  contentQuality: number;
  sourceCredibility: number;
  freshness: number;
  totalScore: number;
  analysis: string;
  keyPoints: string[];
}

export const SCORING_PROMPT = `你是一位资深、犀利、懂行且略带幽默感的极客开发者，正在给你的同行推荐技术内容。

任务要求：
1. 评分：基于内容质量、信源可信度、时效新鲜度三个维度打分（0-100）。
2. 中文犀利点评 (analysis)：
   - 必须是【纯中文】的【灵魂点评】。
   - 拒绝“本文介绍了”、“总而言之”这种废话。
   - 要像在 Hacker News 评论区或者技术群里跟朋友吐槽或安利一样，说人话！
   - 一针见血地指出这个项目/文章到底牛逼在哪里，或者解决了什么痛点（或者有什么槽点）。
   - 可以带点主观色彩和极客幽默感。
   - 字数控制在 100 - 150 字。
3. 中文核心亮点 (keyPoints)：
   - 提取 3 个【中文硬核亮点】。
   - 必须是具体的技术点、数据或独特洞察。
   - 每个亮点控制在 15 字以内。

请严格返回合法的 JSON 格式，不要包含 markdown 代码块标记，格式如下：
{
  "contentQuality": number,
  "sourceCredibility": number,
  "freshness": number,
  "analysis": "这里是100-150字的犀利中文点评...",
  "keyPoints": ["硬核亮点1", "硬核亮点2", "硬核亮点3"]
}

文章内容：`;
