export interface AnilistGraphqlResponse<T> {
  data?: T;
  errors?: { message: string; status?: number }[];
}

// * every field here has to be requested in the query (see anilist.queries.ts)
export interface AnilistManga {
  id: number;
  title: { english: string | null; romaji: string | null };
  description: string | null;
  coverImage: { large: string | null } | null;
  startDate: {
    year: number | null;
    month: number | null;
    day: number | null;
  } | null;
  averageScore: number | null;
}

export interface AnilistSearchData {
  Page: { media: AnilistManga[] };
}

export interface AnilistMediaData {
  Media: AnilistManga;
}
