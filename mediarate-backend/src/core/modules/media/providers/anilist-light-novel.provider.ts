import { Injectable } from '@nestjs/common';
import { MediaType } from '@/generated/prisma/enums';
import { ANILIST_LIGHT_NOVEL_FORMAT_FILTER } from '../clients/anilist/anilist.queries';
import { AnilistProvider } from './anilist.provider';

@Injectable()
export class AnilistLightNovelProvider extends AnilistProvider {
  readonly type = MediaType.LIGHT_NOVEL;
  protected readonly formatFilter = ANILIST_LIGHT_NOVEL_FORMAT_FILTER;
}
