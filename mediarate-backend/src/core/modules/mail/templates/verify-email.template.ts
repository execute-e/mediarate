import { actionEmail, formatHours } from './action-email';

interface VerifyEmailParams {
  displayName: string;
  link: string;
  validForMs: number;
}

export function verifyEmailTemplate({
  displayName,
  link,
  validForMs,
}: VerifyEmailParams) {
  return actionEmail({
    subject: 'Confirm your email on Mediarate',
    displayName,
    paragraphs: [
      'Confirm your email to finish creating your Mediarate account.',
    ],
    buttonLabel: 'Confirm email',
    link,
    note: `The link works for ${formatHours(validForMs)}. If you didn't sign up for Mediarate, just ignore this email.`,
  });
}
