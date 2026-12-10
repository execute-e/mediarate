import { MediaType } from '@/generated/prisma/enums';
import { ExternalMediaResponseDto } from '../dto/response/external-media-response.dto';

import { MediaDetailsDto } from '../dto/response/media-details-response.dto';

// * search results are bare, a single media comes with all its details
export type ExternalMediaWithDetails = ExternalMediaResponseDto & {
  details?: MediaDetailsDto;
};

export interface MediaProvider {
  readonly type: MediaType;
  search(query: string): Promise<ExternalMediaResponseDto[]>;
  getById(id: string): Promise<ExternalMediaWithDetails>;
}

export const MEDIA_PROVIDERS_KEY = Symbol('MEDIA_PROVIDERS_KEY');
