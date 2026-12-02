import { ImageSize } from '../const/storage.const';

// * "cover" scales the image until it fills the target, then crops the rest.
// * if that would mean upscaling, shrink the target instead (same aspect ratio),
// * so a small image is only cropped: 800x600 -> 800x267 for a 3:1 banner
export function fitWithoutUpscale(
  source: ImageSize,
  target: ImageSize,
): ImageSize {
  const coverScale = Math.max(
    target.width / source.width,
    target.height / source.height,
  );
  const k = Math.min(1, 1 / coverScale);

  return {
    width: Math.max(1, Math.round(target.width * k)),
    height: Math.max(1, Math.round(target.height * k)),
  };
}
