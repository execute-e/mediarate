import { Injectable } from '@nestjs/common';
import { ExternalMediaWithDetails, MediaProvider } from '../types/media.types';
import { MediaDetailsDto } from '../dto/response/media-details-response.dto';
import { toCountryName, toFacts, toLanguageName } from '../lib/media-details';
import {
  pickTrailer,
  toBackdropUrl,
  toLinks,
  toPeople,
} from '../clients/tmdb/tmdb.details';
import { MediaPlatform, MediaType } from '@/generated/prisma/enums';
import { ExternalMediaResponseDto } from '../dto/response/external-media-response.dto';
import { TmdbClient } from '../clients/tmdb/tmdb.client';
import {
  TmdbMovieDetails,
  TmdbMovieFullDetails,
  TmdbMovieListItem,
  TmdbPaginatedResponse,
} from '../clients/tmdb/tmdb.types';
import { parseDateOnly } from '@/shared/utils/date.utils';
import { TMDB_POSTER_BASE_URL } from '../clients/tmdb/tmdb.const';

type TmdbSearchMovieResponse = TmdbPaginatedResponse<TmdbMovieListItem>;

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

function formatRuntime(minutes: number | null) {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

@Injectable()
export class TmdbMovieProvider implements MediaProvider {
  readonly type = MediaType.MOVIE;
  readonly platform = MediaPlatform.TMDB;

  public constructor(private readonly tmdbClient: TmdbClient) {}

  private normalizeData(
    data: Pick<
      TmdbMovieDetails,
      | 'id'
      | 'title'
      | 'overview'
      | 'poster_path'
      | 'release_date'
      | 'vote_average'
    >,
  ): ExternalMediaResponseDto {
    return {
      externalId: String(data.id),
      platform: this.platform,
      type: this.type,
      title: data.title,
      description: data.overview,
      imageUrl: data.poster_path
        ? `${TMDB_POSTER_BASE_URL}${data.poster_path}`
        : null,
      releaseDate: parseDateOnly(data.release_date),
      externalRating: data.vote_average,
    };
  }

  public async search(query: string): Promise<ExternalMediaResponseDto[]> {
    const response = await this.tmdbClient.request<TmdbSearchMovieResponse>(
      `search/movie?${new URLSearchParams({ query }).toString()}`,
    );

    return response.results.map((r) => this.normalizeData(r));
  }

  private toDetails(data: TmdbMovieFullDetails): MediaDetailsDto {
    const crew = data.credits?.crew ?? [];
    const byJob = (...jobs: string[]) => [
      ...new Set(crew.filter((c) => jobs.includes(c.job)).map((c) => c.name)),
    ];

    return {
      tagline: data.tagline || null,
      originalTitle:
        data.original_title && data.original_title !== data.title
          ? data.original_title
          : null,
      backdropUrl: toBackdropUrl(data.backdrop_path),
      genres: data.genres?.map((g) => g.name) ?? [],
      facts: toFacts([
        ['Director', byJob('Director')],
        ['Writers', byJob('Screenplay', 'Writer').slice(0, 3)],
        ['Runtime', formatRuntime(data.runtime)],
        ['Status', data.status],
        ['Original language', toLanguageName(data.original_language)],
        ['Countries', data.origin_country?.map((c) => toCountryName(c) ?? c)],
        ['Studios', data.production_companies?.slice(0, 3).map((c) => c.name)],
        ['Budget', data.budget ? money.format(data.budget) : null],
        ['Box office', data.revenue ? money.format(data.revenue) : null],
      ]),
      people: toPeople(
        (data.credits?.cast ?? []).map((c) => ({ ...c, role: c.character })),
      ),
      trailerYoutubeId: pickTrailer(data.videos?.results),
      links: toLinks('movie', data.id, data.imdb_id, data.homepage),
    };
  }

  public async getById(id: string): Promise<ExternalMediaWithDetails> {
    const response = await this.tmdbClient.request<TmdbMovieFullDetails>(
      `movie/${encodeURIComponent(id)}?append_to_response=credits,videos`,
    );

    return {
      ...this.normalizeData(response),
      details: this.toDetails(response),
    };
  }
}
