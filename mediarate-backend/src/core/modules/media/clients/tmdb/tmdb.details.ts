import {
  MediaLinkDto,
  MediaPersonDto,
} from '../../dto/response/media-details-response.dto';
import {
  TMDB_BACKDROP_BASE_URL,
  TMDB_CAST_LIMIT,
  TMDB_PROFILE_BASE_URL,
  TMDB_SITE_URL,
} from './tmdb.const';
import { TmdbVideo } from './tmdb.types';

export const toBackdropUrl = (path?: string | null) =>
  path ? `${TMDB_BACKDROP_BASE_URL}${path}` : null;

export function toPeople(
  cast: { name: string; role?: string; profile_path: string | null }[],
): MediaPersonDto[] {
  return cast.slice(0, TMDB_CAST_LIMIT).map((person) => ({
    name: person.name,
    role: person.role || null,
    imageUrl: person.profile_path
      ? `${TMDB_PROFILE_BASE_URL}${person.profile_path}`
      : null,
  }));
}

// * an official trailer if there is one, then any trailer, then a teaser
export function pickTrailer(videos: TmdbVideo[] = []) {
  const onYoutube = videos.filter((v) => v.site === 'YouTube');
  const trailer =
    onYoutube.find((v) => v.type === 'Trailer' && v.official) ??
    onYoutube.find((v) => v.type === 'Trailer') ??
    onYoutube.find((v) => v.type === 'Teaser');

  return trailer?.key ?? null;
}

export function toLinks(
  type: 'movie' | 'tv',
  id: number,
  imdbId?: string | null,
  homepage?: string,
): MediaLinkDto[] {
  return [
    ...(homepage ? [{ label: 'Official site', url: homepage }] : []),
    ...(imdbId
      ? [{ label: 'IMDb', url: `https://www.imdb.com/title/${imdbId}/` }]
      : []),
    { label: 'TMDB', url: `${TMDB_SITE_URL}/${type}/${id}` },
  ];
}
