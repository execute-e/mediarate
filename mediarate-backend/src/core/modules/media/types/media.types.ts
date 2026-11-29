import { MediaType } from '@/generated/prisma/enums';
import { ExternalMediaResponseDto } from '../dto/response/external-media-response.dto';

export interface MediaProvider {
  readonly type: MediaType;
  search(query: string): Promise<ExternalMediaResponseDto[]>;
  getById(id: string): Promise<ExternalMediaResponseDto>;
}

export const MEDIA_PROVIDERS_KEY = Symbol('MEDIA_PROVIDERS_KEY');
