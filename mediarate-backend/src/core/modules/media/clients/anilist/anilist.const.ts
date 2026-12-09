export const ANILIST_API_URL = 'https://graphql.anilist.co';

// * AniList scores are 0-100, our ratings are 0-10 (same as TMDB's vote_average)
export const ANILIST_SCORE_DIVIDER = 10;

export const ANILIST_SEARCH_PER_PAGE = 20;

// * AniList's rate limit is shared by the whole server, so identical searches
// * from different users are answered from the cache
export const ANILIST_SEARCH_CACHE_TTL_SECONDS = 30 * 60;
export const ANILIST_SEARCH_CACHE_PREFIX = 'anilist:search:v1:';
