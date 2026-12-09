// * one fragment, so search and details always return the same fields
const MANGA_FIELDS = `
  fragment MangaFields on Media {
    id
    title { english romaji }
    description(asHtml: false)
    coverImage { large }
    startDate { year month day }
    averageScore
  }
`;

// * NOVEL is light novels, they will be a separate media type
// * isAdult: false keeps hentai out of the catalog
export const SEARCH_MANGA_QUERY = `
  ${MANGA_FIELDS}
  query ($search: String!, $perPage: Int!) {
    Page(perPage: $perPage) {
      media(
        search: $search
        type: MANGA
        format_not_in: [NOVEL]
        isAdult: false
        sort: SEARCH_MATCH
      ) {
        ...MangaFields
      }
    }
  }
`;

export const GET_MANGA_QUERY = `
  ${MANGA_FIELDS}
  query ($id: Int!) {
    Media(id: $id, type: MANGA, isAdult: false) {
      ...MangaFields
    }
  }
`;
