import { Mail } from '../types/mail.types';

const BRAND_COLOR = '#007e57';

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatHours(ms: number) {
  const hours = ms / (60 * 60 * 1000);
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

interface ActionEmailParams {
  subject: string;
  displayName: string;
  // * plain text, escaped for the html version
  paragraphs: string[];
  buttonLabel: string;
  link: string;
  // * the small print under the button
  note: string;
}

// * an email that asks to open one link: a greeting, some text and a button.
// * inline styles and a table: many email clients ignore <style> and flexbox
export function actionEmail({
  subject,
  displayName,
  paragraphs,
  buttonLabel,
  link,
  note,
}: ActionEmailParams): Omit<Mail, 'to'> {
  const href = escapeHtml(link);
  const paragraphRows = paragraphs
    .map(
      (p) =>
        `<tr><td style="font-size:16px;line-height:24px;padding-bottom:16px;">${escapeHtml(p)}</td></tr>`,
    )
    .join('\n            ');

  return {
    subject,
    text: [
      `Hi ${displayName},`,
      '',
      ...paragraphs,
      '',
      `${buttonLabel}: ${link}`,
      '',
      note,
    ].join('\n'),
    html: `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#1f2430;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;padding:32px;">
            <tr><td style="font-size:20px;font-weight:bold;padding-bottom:16px;">Mediarate</td></tr>
            <tr><td style="font-size:16px;line-height:24px;padding-bottom:8px;">Hi ${escapeHtml(displayName)},</td></tr>
            ${paragraphRows}
            <tr>
              <td style="padding-top:8px;padding-bottom:24px;">
                <a href="${href}" style="display:inline-block;background:${BRAND_COLOR};color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:12px 24px;border-radius:8px;">${escapeHtml(buttonLabel)}</a>
              </td>
            </tr>
            <tr><td style="font-size:13px;line-height:20px;color:#6b7280;padding-bottom:8px;">Or open this link: <a href="${href}" style="color:${BRAND_COLOR};word-break:break-all;">${href}</a></td></tr>
            <tr><td style="font-size:13px;line-height:20px;color:#6b7280;">${escapeHtml(note)}</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`,
  };
}
