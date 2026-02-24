import OpenAI from 'openai';

// 初始化 DeepSeek 客户端 (兼容 OpenAI SDK)
export const ai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || 'sk-placeholder',
  baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
});

export const SCORING_MODEL = 'deepseek-chat'; // 或 deepseek-coder, 根据实际模型名称调整

export interface ScoringResult {
  contentQuality: number;
  sourceCredibility: number;
  freshness: number;
  totalScore: number;
  analysis: string;
  keyPoints: string[];
}

export const SCORING_PROMPT = `你是一个专业的技术内容评估专家。请对以下技术文章进行三维度评分，并提取核心摘要。

任务要求：
1. 评分：基于内容质量、信源可信度、时效新鲜度三个维度打分（0-100）。
2. 中文摘要 (analysis)：生成一段 50-100 字的高质量【中文核心摘要】，精准概括文章主旨，供高知用户快速阅读。
3. 中文亮点 (keyPoints)：提取 3 个【中文核心亮点】，短小精悍（15字以内）。

请严格返回合法的 JSON 格式，不要包含 markdown 代码块标记，格式如下：
{
  "contentQuality": number,
  "sourceCredibility": number,
  "freshness": number,
  "analysis": "这里是50-100字的中文核心摘要...",
  "keyPoints": ["中文亮点1", "中文亮点2", "中文亮点3"]
}

文章内容：`;
