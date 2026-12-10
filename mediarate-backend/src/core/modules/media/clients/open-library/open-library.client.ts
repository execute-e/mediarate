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
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  OPEN_LIBRARY_SEARCH_LIMIT,
  OPEN_LIBRARY_URL,
  OPEN_LIBRARY_USER_AGENT,
} from './open-library.const';
import {
  OpenLibraryRatings,
  OpenLibrarySearchResponse,
  OpenLibraryWork,
} from './open-library.types';

const SEARCH_FIELDS = 'key,title,first_publish_year,cover_i,ratings_average';

@Injectable()
export class OpenLibraryClient {
  private readonly logger = new Logger(OpenLibraryClient.name);

  public async search(query: string): Promise<OpenLibrarySearchResponse> {
    const params = new URLSearchParams({
      q: query,
      limit: String(OPEN_LIBRARY_SEARCH_LIMIT),
      fields: SEARCH_FIELDS,
    });

    try {
      return await this.get<OpenLibrarySearchResponse>(
        `/search.json?${params}`,
      );
    } catch (e) {
      // * a query made only of stop words ("the") is rejected as invalid.
      // * that is a normal state while typing, not a failure: no results
      if (e instanceof UnprocessableEntityException) return { docs: [] };
      throw e;
    }
  }

  // * `id` is only digits (validated upstream), so it can't escape the path
  public async getWork(id: string) {
    const work = await this.get<OpenLibraryWork>(`/works/OL${id}W.json`);

    // * a merged work points to the surviving one
    if (work.type.key === '/type/redirect' && work.location) {
      return this.get<OpenLibraryWork>(`${work.location}.json`);
    }
    return work;
  }

  // * authors, page and edition counts are only in the search index
  public async getWorkStats(workKey: string) {
    const params = new URLSearchParams({
      q: `key:${workKey}`,
      limit: '1',
      fields: 'key,author_name,number_of_pages_median,edition_count,language',
    });
    const { docs } = await this.get<OpenLibrarySearchResponse>(
      `/search.json?${params}`,
    );

    return docs[0];
  }

  public getRatings(workKey: string) {
    return this.get<OpenLibraryRatings>(`${workKey}/ratings.json`);
  }

  private async get<T>(path: string) {
    try {
      return await jsonFetchWrapper<T>(`${OPEN_LIBRARY_URL}${path}`, {
        headers: { 'User-Agent': OPEN_LIBRARY_USER_AGENT },
      });
    } catch (e) {
      throw this.toHttpException(e);
    }
  }

  private toHttpException(e: unknown) {
    if (!(e instanceof HttpRequestError)) return e;

    if (e.status === 404) {
      return new NotFoundException('Book not found on Open Library');
    }

    if (e.status === HttpStatus.UNPROCESSABLE_ENTITY) {
      return new UnprocessableEntityException('Invalid Open Library query');
    }

    if (e.status === HttpStatus.TOO_MANY_REQUESTS) {
      this.logger.warn('Open Library rate limit reached');
      return new HttpException(
        'Open Library is busy right now, try again in a minute',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.logger.error(`Open Library request failed: ${e.message}`, e.body);
    return new BadGatewayException(
      'Open Library is unavailable, try again later',
    );
  }
}
