import {
  HttpRequestError,
  jsonFetchWrapper,
} from '@/shared/lib/json-fetch-wrapper';
import {
  BadGatewayException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ANILIST_API_URL } from './anilist.const';
import { AnilistGraphqlResponse } from './anilist.types';

@Injectable()
export class AnilistClient {
  private readonly logger = new Logger(AnilistClient.name);

  // * GraphQL is plain HTTP: one POST with the query text and its variables.
  // * variables are always passed separately, never glued into the query string
  public async query<T>(query: string, variables: Record<string, unknown>) {
    try {
      const response = await jsonFetchWrapper<AnilistGraphqlResponse<T>>(
        ANILIST_API_URL,
        { method: 'POST', json: { query, variables } },
      );

      // * graphql may answer 200 and still carry errors
      if (response.errors?.length || !response.data) {
        throw new HttpRequestError(
          ANILIST_API_URL,
          response.errors?.[0]?.status,
          JSON.stringify(response.errors),
        );
      }

      return response.data;
    } catch (e) {
      throw this.toHttpException(e);
    }
  }

  private toHttpException(e: unknown) {
    if (!(e instanceof HttpRequestError)) return e;

    if (e.status === 404) {
      return new NotFoundException('Media not found on AniList');
    }

    if (e.status === HttpStatus.TOO_MANY_REQUESTS) {
      this.logger.warn('AniList rate limit reached');
      return new HttpException(
        'AniList is busy right now, try again in a minute',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.logger.error(`AniList request failed: ${e.message}`, e.body);
    return new BadGatewayException('AniList is unavailable, try again later');
  }
}
