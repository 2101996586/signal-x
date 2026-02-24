import { NextResponse } from 'next/server';
import { ai } from '@/lib/ai';
import * as cheerio from 'cheerio';
import { HttpsProxyAgent } from 'https-proxy-agent';

// 强制动态，防止缓存
export const dynamic = 'force-dynamic';

const PROMPT = `你是一个资深、犀利、带点毒舌的技术老哥。请将这篇英文长文翻译成流畅、接地气的中文。
规则：
1. 保持技术准确性。
2. 语气要像在跟朋友私下吹水一样生动有趣，可以使用网络黑话（比如“把这玩意儿打通”、“整一个”）。
3. 遇到枯燥的废话可以适当精简吐槽（用括号加注），遇到极其精彩的观点请用 markdown **加粗** 强调。
4. 请直接输出翻译内容，不要加任何开场白。

文章内容：`;

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ success: false, error: 'Missing url' }, { status: 400 });
    }

    console.log(`[Translate] Fetching URL: ${url}`);

    // 配置代理
    const proxyUrl = process.env.HTTPS_PROXY || process.env.http_proxy;
    const agent = proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined;

    // 1. 抓取原文 (增强 User-Agent)
    const response = await fetch(url, {
      // @ts-ignore
      agent, 
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
      console.warn(`[Translate] Fetch failed: ${response.status} ${response.statusText}`);
      return NextResponse.json({ 
        success: false, 
        error: '哎呀，这个网站的保安太凶了，小爬虫没能溜进去拿到全文~ 要不咱们换一篇看看？' 
      }, { status: 400 }); // 返回 400 而不是 500，让前端处理
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // 2. 提取正文 (智能尝试)
    // 移除干扰元素
    $('script, style, nav, footer, header, iframe, .ad, .advertisement, .sidebar, .cookie-banner, .newsletter-signup').remove();

    let content = '';
    
    // 优先选择语义化标签
    const selectors = ['article', 'main', '.post-content', '.entry-content', '.article-body', '.content', '#content'];
    for (const selector of selectors) {
      if ($(selector).length > 0) {
        content = $(selector).text().trim();
        break;
      }
    }

    // 如果还没找到，尝试聚合所有 p 标签
    if (!content) {
      content = $('p').map((i, el) => $(el).text()).get().join('\n\n');
    }

    if (!content || content.length < 100) {
      console.warn('[Translate] Content too short or empty');
      return NextResponse.json({ 
        success: false, 
        error: '哎呀，这篇文章好像被加密了，或者内容太短，AI 没法下嘴...' 
      }, { status: 400 });
    }

    // 截断过长内容 (防止 Token 溢出，DeepSeek V3 通常支持长文，但保守起见取前 15000 字符)
    const truncatedContent = content.substring(0, 15000);

    console.log(`[Translate] Content extracted (${truncatedContent.length} chars). Sending to AI...`);

    // 3. AI 翻译
    const completion = await ai.chat.completions.create({
      messages: [{ role: 'user', content: `${PROMPT}\n\n${truncatedContent}` }],
      model: 'deepseek-chat',
      stream: false, // 暂时不流式，为了简单
    });

    const translation = completion.choices[0].message.content;

    return NextResponse.json({ success: true, translation });

  } catch (error) {
    console.error('Translate API Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: '哎呀，翻译引擎好像过载了，请稍后再试...' 
    }, { status: 500 });
  }
}
