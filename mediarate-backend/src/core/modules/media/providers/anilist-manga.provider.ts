import { Injectable } from '@nestjs/common';
import { MediaType } from '@/generated/prisma/enums';
import { ANILIST_MANGA_FORMAT_FILTER } from '../clients/anilist/anilist.queries';
import { AnilistProvider } from './anilist.provider';

@Injectable()
export class AnilistMangaProvider extends AnilistProvider {
  readonly type = MediaType.MANGA;
  protected readonly formatFilter = ANILIST_MANGA_FORMAT_FILTER;
}
