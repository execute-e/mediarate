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
  TmdbPaginatedResponse,
  TmdbTvDetails,
  TmdbTvFullDetails,
  TmdbTvListItem,
} from '../clients/tmdb/tmdb.types';
import { parseDateOnly } from '@/shared/utils/date.utils';
import { TMDB_POSTER_BASE_URL } from '../clients/tmdb/tmdb.const';

type TmdbSearchTvResponse = TmdbPaginatedResponse<TmdbTvListItem>;

@Injectable()
export class TmdbTvProvider implements MediaProvider {
  readonly type = MediaType.TV;
  readonly platform = MediaPlatform.TMDB;

  public constructor(private readonly tmdbClient: TmdbClient) {}

  // * tv shows use name / first_air_date instead of title / release_date
  private normalizeData(
    data: Pick<
      TmdbTvDetails,
      | 'id'
      | 'name'
      | 'overview'
      | 'poster_path'
      | 'first_air_date'
      | 'vote_average'
    >,
  ): ExternalMediaResponseDto {
    return {
      externalId: String(data.id),
      platform: this.platform,
      type: this.type,
      title: data.name,
      description: data.overview,
      imageUrl: data.poster_path
        ? `${TMDB_POSTER_BASE_URL}${data.poster_path}`
        : null,
      releaseDate: parseDateOnly(data.first_air_date),
      externalRating: data.vote_average,
    };
  }

  public async search(query: string): Promise<ExternalMediaResponseDto[]> {
    const response = await this.tmdbClient.request<TmdbSearchTvResponse>(
      `search/tv?${new URLSearchParams({ query }).toString()}`,
    );

    return response.results.map((r) => this.normalizeData(r));
  }

  private toDetails(data: TmdbTvFullDetails): MediaDetailsDto {
    const episodeMinutes = data.episode_run_time?.[0];

    return {
      tagline: data.tagline || null,
      originalTitle:
        data.original_name && data.original_name !== data.name
          ? data.original_name
          : null,
      backdropUrl: toBackdropUrl(data.backdrop_path),
      genres: data.genres?.map((g) => g.name) ?? [],
      facts: toFacts([
        ['Created by', data.created_by?.map((c) => c.name)],
        ['Seasons', data.number_of_seasons],
        ['Episodes', data.number_of_episodes],
        ['Episode length', episodeMinutes ? `${episodeMinutes}m` : null],
        ['Status', data.status],
        ['Last aired', data.last_air_date?.slice(0, 4)],
        ['Networks', data.networks?.slice(0, 3).map((n) => n.name)],
        ['Original language', toLanguageName(data.original_language)],
        ['Countries', data.origin_country?.map((c) => toCountryName(c) ?? c)],
        ['Studios', data.production_companies?.slice(0, 3).map((c) => c.name)],
      ]),
      people: toPeople(
        (data.aggregate_credits?.cast ?? []).map((c) => ({
          ...c,
          role: c.roles?.[0]?.character,
        })),
      ),
      trailerYoutubeId: pickTrailer(data.videos?.results),
      links: toLinks('tv', data.id, data.external_ids?.imdb_id, data.homepage),
    };
  }

  public async getById(id: string): Promise<ExternalMediaWithDetails> {
    const response = await this.tmdbClient.request<TmdbTvFullDetails>(
      `tv/${encodeURIComponent(id)}?append_to_response=aggregate_credits,videos,external_ids`,
    );

    return {
      ...this.normalizeData(response),
      details: this.toDetails(response),
    };
  }
}
