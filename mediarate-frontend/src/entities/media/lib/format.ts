export function getReleaseYear(releaseDate: string | null) {
  return releaseDate ? new Date(releaseDate).getFullYear() : null;
}

export function formatRating(rating: number | null) {
  return rating === null ? null : rating.toFixed(1);
}

// * Open Library covers redirect to archive.org and answer in 10+ seconds, while
// * the next/image optimizer gives up on its upstream after 7: it returns 504 and
// * the poster never shows. the browser can wait, so these load directly
export function isUnoptimizedImage(url: string) {
  return new URL(url).hostname === "covers.openlibrary.org";
}
