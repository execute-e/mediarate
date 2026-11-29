export function getReleaseYear(releaseDate: string | null) {
  return releaseDate ? new Date(releaseDate).getFullYear() : null;
}

export function formatRating(rating: number | null) {
  return rating === null ? null : rating.toFixed(1);
}
