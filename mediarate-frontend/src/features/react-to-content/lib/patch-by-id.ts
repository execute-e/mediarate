type Item = Record<string, unknown>;

// * walks any cached shape (a single item, a list, pages of lists) and
// * changes the one with this id
export function patchById(
  data: unknown,
  id: string,
  patch: (item: Item) => Item,
): unknown {
  if (Array.isArray(data)) {
    return data.map((value) => patchById(value, id, patch));
  }
  if (!data || typeof data !== "object") return data;

  const item = data as Item;
  if (item.id === id && "likeCount" in item) return patch(item);

  return Object.fromEntries(
    Object.entries(item).map(([key, value]) => [
      key,
      patchById(value, id, patch),
    ]),
  );
}
