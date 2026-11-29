import { Injectable } from '@nestjs/common';
import { MediaProvider } from '../types/media.types';
import { MediaPlatform, MediaType } from '@/generated/prisma/enums';
import { ExternalMediaResponseDto } from '../dto/response/external-media-response.dto';
import { TmdbClient } from '../clients/tmdb/tmdb.client';
import {
  TmdbMovieDetails,
  TmdbMovieListItem,
  TmdbPaginatedResponse,
} from '../clients/tmdb/tmdb.types';
import { parseDateOnly } from '@/shared/utils/date.utils';
import { TMDB_POSTER_BASE_URL } from '../clients/tmdb/tmdb.const';

type TmdbSearchMovieResponse = TmdbPaginatedResponse<TmdbMovieListItem>;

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

  public async getById(id: string): Promise<ExternalMediaResponseDto> {
    const response = await this.tmdbClient.request<TmdbMovieDetails>(
      `movie/${encodeURIComponent(id)}`,
    );

    return this.normalizeData(response);
  }
}
