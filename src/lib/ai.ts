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

export const SCORING_PROMPT = `你是一位资深技术编辑，正在为高水平开发者筛选资讯。请对以下技术文章进行深度提炼和评分。

任务要求：
1. 评分：基于内容质量、信源可信度、时效新鲜度三个维度打分（0-100）。
2. 中文深度摘要 (analysis)：
   - 必须是【纯中文】的【深度内容提炼】。
   - 详细说明这篇文章/项目到底做了什么、核心功能是什么、解决了什么技术痛点。
   - 严禁写成“本文介绍了...”或“这篇文章评价了...”的格式，直接陈述事实和技术细节。
   - 拒绝空泛的评价，只写干货。
   - 字数强制控制在 100 - 150 字之间。
3. 中文核心亮点 (keyPoints)：
   - 提取 3 个【中文核心亮点】。
   - 必须是具体的技术点、数据或独特洞察。
   - 每个亮点控制在 15 字以内。

请严格返回合法的 JSON 格式，不要包含 markdown 代码块标记，格式如下：
{
  "contentQuality": number,
  "sourceCredibility": number,
  "freshness": number,
  "analysis": "这里是100-150字的中文深度内容提炼...",
  "keyPoints": ["技术亮点1", "技术亮点2", "技术亮点3"]
}

文章内容：`;
