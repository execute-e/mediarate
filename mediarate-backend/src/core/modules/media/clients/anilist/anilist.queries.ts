// * one fragment, so search and details always return the same fields
const ANILIST_MEDIA_FIELDS = `
  fragment MediaFields on Media {
    id
    title { english romaji }
    description(asHtml: false)
    coverImage { large }
    startDate { year month day }
    averageScore
  }
`;

// * on AniList light novels are type MANGA with format NOVEL, so manga and
// * light novels are told apart by the format filter only
export const ANILIST_MANGA_FORMAT_FILTER = 'format_not_in: [NOVEL]';
export const ANILIST_LIGHT_NOVEL_FORMAT_FILTER = 'format: NOVEL';

// * isAdult: false keeps hentai out of the catalog
export const buildSearchQuery = (formatFilter: string) => `
  ${ANILIST_MEDIA_FIELDS}
  query ($search: String!, $perPage: Int!) {
    Page(perPage: $perPage) {
      media(
        search: $search
        type: MANGA
        ${formatFilter}
        isAdult: false
        sort: SEARCH_MATCH
      ) {
        ...MediaFields
      }
    }
  }
`;

export const buildGetQuery = (formatFilter: string) => `
  ${ANILIST_MEDIA_FIELDS}
  query ($id: Int!) {
    Media(id: $id, type: MANGA, ${formatFilter}, isAdult: false) {
      ...MediaFields
    }
  }
`;
