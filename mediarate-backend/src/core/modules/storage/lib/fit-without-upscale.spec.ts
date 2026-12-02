import { IMAGE_SIZE } from '../const/storage.const';
import { fitWithoutUpscale } from './fit-without-upscale';

const BANNER = IMAGE_SIZE.banners; // 1920x640
const AVATAR = IMAGE_SIZE.avatars; // 512x512

describe('fitWithoutUpscale', () => {
  it('downscales a big image to exactly the target size', () => {
    expect(fitWithoutUpscale({ width: 4000, height: 3000 }, BANNER)).toEqual(
      BANNER,
    );
  });

  it('keeps an image that already has the target size', () => {
    expect(fitWithoutUpscale({ width: 1920, height: 640 }, BANNER)).toEqual(
      BANNER,
    );
  });

  it('only crops a small image instead of upscaling it', () => {
    expect(fitWithoutUpscale({ width: 800, height: 600 }, BANNER)).toEqual({
      width: 800,
      height: 267,
    });
  });

  it('crops a too wide image by its height', () => {
    expect(fitWithoutUpscale({ width: 2000, height: 400 }, BANNER)).toEqual({
      width: 1200,
      height: 400,
    });
  });

  it('makes a square for avatars', () => {
    expect(fitWithoutUpscale({ width: 3000, height: 2000 }, AVATAR)).toEqual(
      AVATAR,
    );
    expect(fitWithoutUpscale({ width: 300, height: 200 }, AVATAR)).toEqual({
      width: 200,
      height: 200,
    });
  });

  // * it.each runs the same check for every row of the table
  it.each([
    [4000, 3000],
    [800, 600],
    [2000, 400],
    [300, 1200],
    [50, 50],
  ])('never returns more pixels than the %ix%i source has', (width, height) => {
    const result = fitWithoutUpscale({ width, height }, BANNER);

    expect(result.width).toBeLessThanOrEqual(width);
    expect(result.height).toBeLessThanOrEqual(height);
    // * and the banner stays 3:1. pixels are whole numbers, so rounding
    // * may shift it by a pixel: 50x50 -> 50x17, not the impossible 50x16.67
    expect(Math.abs(result.width - result.height * 3)).toBeLessThanOrEqual(2);
  });
});
