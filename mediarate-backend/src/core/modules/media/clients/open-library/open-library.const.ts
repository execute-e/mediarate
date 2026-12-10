export const OPEN_LIBRARY_URL = 'https://openlibrary.org';
export const OPEN_LIBRARY_COVERS_URL = 'https://covers.openlibrary.org';

// * Open Library asks automated clients to identify themselves
export const OPEN_LIBRARY_USER_AGENT = 'mediarate (https://mediarate.co)';

// * Open Library ratings are 1-5, our ratings are 0-10
export const OPEN_LIBRARY_RATING_MULTIPLIER = 2;

export const OPEN_LIBRARY_SEARCH_LIMIT = 20;

export const OPEN_LIBRARY_SEARCH_CACHE_TTL_SECONDS = 30 * 60;
export const OPEN_LIBRARY_SEARCH_CACHE_PREFIX = 'open-library:search:v1:';
