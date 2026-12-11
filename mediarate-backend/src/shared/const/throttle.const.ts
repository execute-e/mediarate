import { hours, minutes } from '@nestjs/throttler';

export const DEFAULT_THROTTLE = { ttl: minutes(1), limit: 100 };

export const LOGIN_THROTTLE = { default: { ttl: minutes(1), limit: 5 } };
export const REGISTER_THROTTLE = { default: { ttl: hours(1), limit: 5 } };

// * each request may send an email
export const RESEND_VERIFICATION_THROTTLE = {
  default: { ttl: hours(1), limit: 5 },
};

// * each request may send an email
export const FORGOT_PASSWORD_THROTTLE = {
  default: { ttl: hours(1), limit: 5 },
};

// * the token is 256 random bits, guessing is pointless; this only stops floods.
// * used for every link from an email
export const EMAIL_LINK_THROTTLE = {
  default: { ttl: minutes(1), limit: 10 },
};

// image processing (sharp) is the most cpu-heavy operation in the app
export const IMAGE_UPLOAD_THROTTLE = {
  default: { ttl: minutes(1), limit: 10 },
};

// * every request hits TMDB and spends our api quota
export const EXTERNAL_SEARCH_THROTTLE = {
  default: { ttl: minutes(1), limit: 30 },
};

export const SUGGEST_MEDIA_THROTTLE = { default: { ttl: hours(1), limit: 20 } };

export const REVIEW_WRITE_THROTTLE = {
  default: { ttl: minutes(1), limit: 20 },
};

export const LIST_WRITE_THROTTLE = {
  default: { ttl: minutes(1), limit: 30 },
};

export const REPORT_THROTTLE = {
  default: { ttl: minutes(10), limit: 20 },
};

export const APPEAL_THROTTLE = { default: { ttl: hours(1), limit: 10 } };

// * public and checks a password
export const BAN_APPEAL_THROTTLE = { default: { ttl: hours(1), limit: 5 } };

// * likes, favorites and follows
export const SOCIAL_WRITE_THROTTLE = {
  default: { ttl: minutes(1), limit: 60 },
};
