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

export const SCORING_PROMPT = `你是一个专业的技术内容评估专家。请对以下技术文章进行三维度评分。

评分维度：
1. 内容质量 (0-100): 技术深度、原创性、实用价值、写作质量
2. 信源可信度 (0-100): 作者权威性、来源可靠性、历史表现
3. 时效新鲜度 (0-100): 发布时间、技术相关性、趋势匹配度

请严格返回合法的 JSON 格式，不要包含 markdown 代码块标记，格式如下：
{
  "contentQuality": number,
  "sourceCredibility": number,
  "freshness": number,
  "analysis": "简要分析(50字以内)",
  "keyPoints": ["要点1", "要点2", "要点3"]
}

文章内容：`;
