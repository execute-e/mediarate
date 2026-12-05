import { readFileSync } from 'node:fs';
import { ValidateBy } from 'class-validator';

// * a community list of temporary mailbox services (10minutemail, mailinator, ...).
// * loaded once at startup
function loadList(file: string): string[] {
  const path = require.resolve(`disposable-email-domains/${file}`);
  return JSON.parse(readFileSync(path, 'utf8')) as string[];
}

const DISPOSABLE_DOMAINS = new Set(loadList('index.json'));
// * any subdomain of these is disposable too
const DISPOSABLE_WILDCARDS = loadList('wildcard.json');

export function isDisposableEmail(email: string) {
  const domain = email.split('@').pop()?.toLowerCase() ?? '';

  return (
    DISPOSABLE_DOMAINS.has(domain) ||
    DISPOSABLE_WILDCARDS.some((w) => domain === w || domain.endsWith(`.${w}`))
  );
}

// * temporary mailboxes make fake accounts cheap
export function IsNotDisposableEmail() {
  return ValidateBy({
    name: 'isNotDisposableEmail',
    validator: {
      validate: (value: unknown) =>
        typeof value === 'string' && !isDisposableEmail(value),
      defaultMessage: () => 'Temporary email addresses are not allowed',
    },
  });
}
