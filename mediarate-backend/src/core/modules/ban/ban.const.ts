export const BAN_CACHE_PREFIX = 'ban:v1:';
// * a ban and an unban write the cache themselves, the ttl only limits how long
// * a value can be wrong if that write fails
export const BAN_CACHE_TTL_SECONDS = 60;
