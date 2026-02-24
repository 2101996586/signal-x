import nodemailer from 'nodemailer';

// 从环境变量读取配置
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const EMAIL_FROM = process.env.EMAIL_FROM || '"Signal-X Intel" <noreply@signal-x.local>';
const EMAIL_TO = process.env.EMAIL_TO; // 接收告警的邮箱

// 初始化 Transporter
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT === 465, // true for 465, false for other ports
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

export interface EmailPayload {
  title: string;
  summary: string;
  score: number;
  url: string;
  sourceName: string;
  scores: {
    quality: number;
    credibility: number;
    freshness: number;
  };
}

export async function sendEmailAlert(payload: EmailPayload) {
  if (!SMTP_HOST || !SMTP_USER || !EMAIL_TO) {
    console.warn('[Notifier] SMTP not configured. Skipping email alert.');
    return;
  }

  const { title, summary, score, url, sourceName, scores } = payload;

  console.log(`[Notifier] Sending alert for: ${title} (${score}分)`);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333; line-height: 1.6;">
      
      <!-- Header -->
      <div style="border-bottom: 1px solid #eee; padding-bottom: 15px; margin-bottom: 20px;">
        <h2 style="margin: 0; font-size: 24px; color: #111;">🔥 Signal-X 极品情报</h2>
        <p style="margin: 5px 0 0; color: #666; font-size: 14px;">来源: ${sourceName}</p>
      </div>

      <!-- Score Badge -->
      <div style="margin-bottom: 25px;">
        <span style="background-color: #000; color: #fff; padding: 8px 12px; border-radius: 6px; font-weight: bold; font-size: 18px; font-family: monospace;">
          ${score} 分
        </span>
        <span style="color: #888; font-size: 12px; margin-left: 10px;">
          (Q:${scores.quality} / C:${scores.credibility} / F:${scores.freshness})
        </span>
      </div>

      <!-- Content -->
      <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; border-left: 4px solid #000; margin-bottom: 25px;">
        <h3 style="margin-top: 0; font-size: 18px;">${title}</h3>
        <p style="margin-bottom: 0; color: #444;">${summary}</p>
      </div>

      <!-- CTA Button -->
      <div style="text-align: center; margin-top: 30px;">
        <a href="${url}" style="background-color: #2563eb; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
          ↗ 立即阅读原文
        </a>
      </div>

      <!-- Footer -->
      <div style="margin-top: 40px; border-top: 1px solid #eee; padding-top: 15px; text-align: center; color: #999; font-size: 12px;">
        Signal-X Solo Edition • AI 驱动的跨界情报中心
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: EMAIL_FROM,
      to: EMAIL_TO,
      subject: `[🔥Signal-X 极品情报] ${score}分: ${title}`,
      html,
    });
    console.log('[Notifier] Email sent successfully.');
  } catch (error) {
    console.error('[Notifier] Failed to send email:', error);
  }
}
