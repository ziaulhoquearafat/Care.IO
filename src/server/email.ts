import "server-only";
import { clinic } from "@/lib/clinic";

/** Without a Resend key a developer reads emails in the terminal. The live site has to say it can't send. */
export const canSendEmail = () => process.env.NODE_ENV !== "production" || !!process.env.RESEND_API_KEY;

export const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

type Mail = {
  to: string;
  subject: string;
  preview: string;
  title: string;
  text: string;
  button: { label: string; path: string };
  small?: string;
};

export async function sendEmail(mail: Mail) {
  const url = siteUrl + mail.button.path;
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (!canSendEmail()) throw new Error("RESEND_API_KEY is missing, so no email can be sent.");
    console.log(`\n[email] To: ${mail.to}\n[email] ${mail.subject}\n[email] ${mail.button.label}: ${url}\n`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM ?? "Care.IO <onboarding@resend.dev>",
      to: mail.to,
      subject: mail.subject,
      html: html(mail, url),
      text: [mail.title, mail.text, `${mail.button.label}: ${url}`, mail.small].filter(Boolean).join("\n\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  // The status is enough to debug with, and the body can repeat the person's address.
  if (!res.ok) throw new Error(`Resend refused an email (${res.status}).`);
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const font = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const table = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';

/** Tables and inline styles only, because Outlook and Gmail ignore most other CSS. Colors are the design's. */
function html(m: Mail, url: string) {
  const row = (inside: string, pad = "0 24px 20px") => `<tr><td style="padding:${pad};${font};">${inside}</td></tr>`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${esc(m.subject)}</title>
<style>@media (prefers-color-scheme:dark){.m-bg{background:#0d1117!important}.m-card{background:#161b22!important;border-color:#30363d!important}.m-ink{color:#e6edf3!important}.m-mut{color:#9da7b3!important;border-color:#30363d!important}.m-btn{background:#8fd0f5!important}.m-btn a{color:#0d2036!important}}</style></head>
<body class="m-bg" style="margin:0;padding:0;background:#edf1f5;"><div style="display:none;max-height:0;overflow:hidden;">${esc(m.preview)}</div>
<table ${table} class="m-bg" width="100%" style="background:#edf1f5;"><tr><td align="center" style="padding:28px 12px 34px;">
<table ${table} class="m-card" width="100%" style="max-width:600px;background:#ffffff;border:1px solid #d3dbe4;border-radius:18px;text-align:left;">
${row(`<span class="m-ink" style="font-size:24px;line-height:28px;font-weight:700;letter-spacing:-0.8px;color:#0d2036;">Care.IO</span>`, "26px 24px 22px")}
${row(`<h1 class="m-ink" style="margin:0;font-size:29px;line-height:35px;letter-spacing:-0.6px;color:#0d2036;">${esc(m.title)}</h1>`, "0 24px 18px")}
${row(`<p class="m-ink" style="margin:0;font-size:16px;line-height:25px;color:#0d2036;">${esc(m.text)}</p>`)}
${row(`<table ${table}><tr><td class="m-btn" style="background:#0d2036;border-radius:10px;"><a href="${esc(url)}" style="display:inline-block;padding:14px 24px;${font};font-size:16px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none;">${esc(m.button.label)}</a></td></tr></table>`, "4px 24px 24px")}
${m.small ? row(`<p class="m-mut" style="margin:0;font-size:15px;line-height:23px;color:#4a5b70;">${esc(m.small)}</p>`) : ""}
${row(`<p class="m-mut" style="margin:4px 0 0;padding:18px 0 0;border-top:1px solid #d3dbe4;font-size:14px;line-height:21px;color:#4a5b70;">Care.IO, ${clinic.address}<br>${clinic.phone}</p>`, "0 24px 28px")}
</table></td></tr></table></body></html>`;
}
