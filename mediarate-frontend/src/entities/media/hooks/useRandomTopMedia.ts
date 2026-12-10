import { useQuery } from "@tanstack/react-query";
import { MediaApi } from "../api/media-api";

export function useRandomTopMedia() {
  const { data } = useQuery(MediaApi.randomTopQueryOptions());

  return { data };
}
