import { actionEmail, formatHours } from './action-email';

interface ResetPasswordParams {
  displayName: string;
  username: string;
  link: string;
  validForMs: number;
}

export function resetPasswordTemplate({
  displayName,
  username,
  link,
  validForMs,
}: ResetPasswordParams) {
  return actionEmail({
    subject: 'Reset your password on Mediarate',
    displayName,
    paragraphs: [
      'We got a request to reset the password of your Mediarate account.',
      // * you log in by username, and whoever forgot the password may have forgotten it too
      `Your username is ${username}.`,
    ],
    buttonLabel: 'Reset password',
    link,
    note: `The link works for ${formatHours(validForMs)}. If you didn't ask to reset your password, just ignore this email: it stays the same.`,
  });
}
