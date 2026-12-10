// * partial Fisher-Yates: only the first `count` slots get shuffled
export function pickRandom<T>(list: readonly T[], count: number): T[] {
  const copy = [...list];
  const size = Math.min(count, copy.length);

  for (let i = 0; i < size; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.slice(0, size);
}
