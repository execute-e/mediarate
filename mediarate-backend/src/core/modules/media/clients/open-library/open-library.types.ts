export interface OpenLibrarySearchDoc {
  // * "/works/OL893414W"
  key: string;
  title: string;
  first_publish_year?: number;
  cover_i?: number;
  ratings_average?: number;
  // * asked for only by getWorkStats
  author_name?: string[];
  number_of_pages_median?: number;
  edition_count?: number;
  language?: string[];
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
  subjects?: string[];
  subject_people?: string[];
  subject_places?: string[];
  links?: { title: string; url: string }[];
  // * merged works answer with a redirect instead of an error
  type: { key: string };
  location?: string;
}

export interface OpenLibraryRatings {
  summary: { average: number | null; count: number };
}
