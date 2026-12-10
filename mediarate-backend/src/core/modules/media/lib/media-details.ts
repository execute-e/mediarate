import {
  MediaDetailsDto,
  MediaFactDto,
} from '../dto/response/media-details-response.dto';

export const emptyMediaDetails = (): MediaDetailsDto => ({
  tagline: null,
  originalTitle: null,
  backdropUrl: null,
  genres: [],
  facts: [],
  people: [],
  trailerYoutubeId: null,
  links: [],
});

// * drops the facts the source knows nothing about. 0 counts as unknown:
// * that is how TMDB reports a missing budget or runtime
export function toFacts(
  entries: [string, string | number | string[] | null | undefined][],
): MediaFactDto[] {
  return entries.flatMap(([label, value]) => {
    const text = Array.isArray(value) ? value.join(', ') : value;
    return text ? [{ label, value: String(text) }] : [];
  });
}

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

// * DisplayNames throws on a malformed code, the sources are not always clean
function displayName(names: Intl.DisplayNames, code?: string | null) {
  if (!code) return null;
  try {
    return names.of(code) ?? null;
  } catch {
    return null;
  }
}

export const toLanguageName = (code?: string | null) =>
  displayName(languageNames, code);

export const toCountryName = (code?: string | null) =>
  displayName(regionNames, code);
