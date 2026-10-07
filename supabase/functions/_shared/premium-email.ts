import { EMAIL_DARK_CSS, preserveEmailColors } from "./email-colors.ts";

// Public branding is served independently from private profile images.
export const EMAIL_LOGO_URL = "https://erepyjwzrwhyvrnttale.supabase.co/functions/v1/public-logo";
export const EMAIL_FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

export function premiumEmail(title: string, subtitle: string, content: string): string {
  return preserveEmailColors(`<!DOCTYPE html>
<html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>${EMAIL_DARK_CSS}</style></head>
<body class="email-dark body" bgcolor="#000000" style="margin:0;padding:0;background:#000000;color:#f5f5f7;font-family:${EMAIL_FONT};">
<table class="email-dark" bgcolor="#000000" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#000000;"><tr><td align="center" bgcolor="#000000" style="padding:32px 12px;background:#000000;">
<table bgcolor="#0f0f10" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#0f0f10;border:1px solid #2c2c2e;border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35);">
<tr><td bgcolor="#090909" style="padding:34px 28px 26px;text-align:center;border-bottom:1px solid #2c2c2e;background:#090909;">
<img src="${EMAIL_LOGO_URL}" width="48" height="48" alt="Frilanshem" style="display:block;width:48px;height:48px;margin:0 auto 12px;border:0;">
<p style="margin:0 0 5px;color:#f5f5f7;font-size:17px;font-weight:750;line-height:1.3;">Frilanshem</p>
<p style="margin:0;color:#8e8e93;font-size:11px;line-height:1.4;letter-spacing:1.4px;text-transform:uppercase;">Din väg till rätt frilansare</p></td></tr>
<tr><td bgcolor="#0f0f10" style="padding:36px 28px 32px;background:#0f0f10;">
${title ? `<h1 style="margin:0 0 10px;color:#f5f5f7;font-size:25px;line-height:1.25;font-weight:750;letter-spacing:0;">${title}</h1>` : ''}
${subtitle ? `<p style="margin:0 0 28px;color:#b8b8bd;font-size:15px;line-height:1.7;">${subtitle}</p>` : ''}
${content}</td></tr>
<tr><td bgcolor="#090909" style="padding:23px 28px;text-align:center;border-top:1px solid #2c2c2e;background:#090909;">
<p style="margin:0 0 5px;color:#f5f5f7;font-size:13px;font-weight:650;">Frilanshem</p>
<p style="margin:0;color:#6e6e73;font-size:11px;line-height:1.5;">Support: <a href="mailto:support@frilanshem.se" style="color:#c7c7cc;text-decoration:none;">support@frilanshem.se</a></p>
</td></tr></table></td></tr></table></body></html>`);
}

export function premiumCodeEmail(title: string, intro: string, code: string, helper: string): string {
  return premiumEmail(title, intro, `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;background:#1c1c1e;border:1px solid #38383a;border-radius:12px;"><tr><td align="center" style="padding:20px 14px;color:#ffffff;font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace;font-size:32px;font-weight:750;line-height:1;letter-spacing:8px;">${code}</td></tr></table>
<p style="margin:0;color:#9a9a9f;font-size:13px;line-height:1.65;">${helper}</p>`);
}
