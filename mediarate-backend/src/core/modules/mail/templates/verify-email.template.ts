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

interface VerifyEmailParams {
  displayName: string;
  link: string;
  validForHours: number;
}

// * inline styles and a table: many email clients ignore <style> and flexbox
export function verifyEmailTemplate({
  displayName,
  link,
  validForHours,
}: VerifyEmailParams): Omit<Mail, 'to'> {
  const name = escapeHtml(displayName);
  const href = escapeHtml(link);

  return {
    subject: 'Confirm your email on Mediarate',
    text: [
      `Hi ${displayName},`,
      '',
      'Confirm your email to finish creating your Mediarate account:',
      link,
      '',
      `The link works for ${validForHours} hours. If you didn't sign up for Mediarate, just ignore this email.`,
    ].join('\n'),
    html: `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#1f2430;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;padding:32px;">
            <tr><td style="font-size:20px;font-weight:bold;padding-bottom:16px;">Mediarate</td></tr>
            <tr><td style="font-size:16px;line-height:24px;padding-bottom:8px;">Hi ${name},</td></tr>
            <tr><td style="font-size:16px;line-height:24px;padding-bottom:24px;">Confirm your email to finish creating your Mediarate account.</td></tr>
            <tr>
              <td style="padding-bottom:24px;">
                <a href="${href}" style="display:inline-block;background:${BRAND_COLOR};color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:12px 24px;border-radius:8px;">Confirm email</a>
              </td>
            </tr>
            <tr><td style="font-size:13px;line-height:20px;color:#6b7280;padding-bottom:8px;">Or open this link: <a href="${href}" style="color:${BRAND_COLOR};word-break:break-all;">${href}</a></td></tr>
            <tr><td style="font-size:13px;line-height:20px;color:#6b7280;">The link works for ${validForHours} hours. If you didn't sign up for Mediarate, just ignore this email.</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`,
  };
}
