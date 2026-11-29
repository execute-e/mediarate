import { Injectable } from '@nestjs/common';
import { MediaProvider } from '../types/media.types';
import { MediaPlatform, MediaType } from '@/generated/prisma/enums';
import { ExternalMediaResponseDto } from '../dto/response/external-media-response.dto';
import { TmdbClient } from '../clients/tmdb/tmdb.client';
import {
  TmdbPaginatedResponse,
  TmdbTvDetails,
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

  public async getById(id: string): Promise<ExternalMediaResponseDto> {
    const response = await this.tmdbClient.request<TmdbTvDetails>(
      `tv/${encodeURIComponent(id)}`,
    );

    return this.normalizeData(response);
  }
}
