export interface AnilistGraphqlResponse<T> {
  data?: T;
  errors?: { message: string; status?: number }[];
}

// * every field here has to be requested in the query (see anilist.queries.ts)
export interface AnilistMedia {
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
  Page: { media: AnilistMedia[] };
}

export interface AnilistMediaDetails extends AnilistMedia {
  title: AnilistMedia['title'] & { native?: string | null };
  bannerImage?: string | null;
  genres?: string[] | null;
  status?: string | null;
  chapters?: number | null;
  volumes?: number | null;
  countryOfOrigin?: string | null;
  source?: string | null;
  siteUrl?: string | null;
  trailer?: { id: string; site: string } | null;
  staff?: {
    edges: { role: string; node: { name: { full: string | null } } }[];
  } | null;
  characters?: {
    edges: {
      role: string;
      node: {
        name: { full: string | null };
        image: { medium: string | null } | null;
      };
    }[];
  } | null;
}

export interface AnilistMediaData {
  Media: AnilistMediaDetails;
}
