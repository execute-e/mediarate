export interface OpenLibrarySearchDoc {
  // * "/works/OL893414W"
  key: string;
  title: string;
  first_publish_year?: number;
  cover_i?: number;
  ratings_average?: number;
}

export interface OpenLibrarySearchResponse {
  docs: OpenLibrarySearchDoc[];
}

export interface OpenLibraryWork {
  key: string;
  title?: string;
  // * a plain string or { type, value }
  description?: string | { value: string };
  covers?: number[];
  first_publish_date?: string;
  // * merged works answer with a redirect instead of an error
  type: { key: string };
  location?: string;
}

export interface OpenLibraryRatings {
  summary: { average: number | null; count: number };
}
