export interface Mail {
  to: string;
  subject: string;
  html: string;
  // * plain text copy for clients that don't show html, also helps against spam filters
  text: string;
}
