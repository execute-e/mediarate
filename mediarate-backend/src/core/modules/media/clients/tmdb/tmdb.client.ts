import {
  HttpRequestError,
  jsonFetchWrapper,
} from '@/shared/lib/json-fetch-wrapper';
import {
  BadGatewayException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TmdbClient {
  private readonly baseUrl = 'https://api.themoviedb.org/3';
  private readonly logger = new Logger(TmdbClient.name);

  public constructor(private readonly configService: ConfigService) {}

  public async request<T>(url: string) {
    const accessToken = this.configService.getOrThrow<string>(
      'TMDB_API_READ_ACCESS_TOKEN',
    );

    try {
      return await jsonFetchWrapper<T>(`${this.baseUrl}/${url}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (e) {
      throw this.toHttpException(e);
    }
  }

  private toHttpException(e: unknown) {
    if (!(e instanceof HttpRequestError)) return e;

    if (e.status === 404) {
      return new NotFoundException('Media not found on TMDB');
    }

    this.logger.error(`TMDB request failed: ${e.message}`, e.body);
    return new BadGatewayException('TMDB is unavailable, try again later');
  }
}
