import { Transform } from 'class-transformer';

// * "   " and "" mean "no text", so they become undefined
export const TrimToUndefined = () =>
  Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    return value.trim() || undefined;
  });
