import { join } from 'node:path';
import { StorageFolder } from '../types/storage.types';

export const UPLOADS_ROOT = join(process.cwd(), 'uploads');

export const WEBP_QUALITY = 80;

export interface ImageSize {
  width: number;
  height: number;
}

// * images are center-cropped to this aspect ratio and scaled down to this size,
// * smaller images are only cropped, never upscaled
export const IMAGE_SIZE: Record<StorageFolder, ImageSize> = {
  avatars: { width: 512, height: 512 },
  // * 3:1, same as the profile banner on the frontend (aspect-3/1)
  banners: { width: 1920, height: 640 },
};
