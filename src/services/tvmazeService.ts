import type { CastMember, Show, ShowWithCast, TvmazeSearchResult } from '../types/show';

const BASE_URL = (import.meta.env.VITE_TVMAZE_API_URL as string | undefined) || 'https://api.tvmaze.com';

async function fetchJson<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, { signal });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('The requested show could not be found.');
    }
    if (response.status === 429) {
      throw new Error('Too many requests to the catalog service. Please wait a moment and try again.');
    }
    throw new Error(`Catalog request failed (HTTP ${response.status}).`);
  }

  return (await response.json()) as T;
}

export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const encodedQuery = encodeURIComponent(query);
  const results = await fetchJson<TvmazeSearchResult[]>(`/search/shows?q=${encodedQuery}`, signal);
  return results.map((entry) => entry.show);
}

export async function getShowById(id: number, signal?: AbortSignal): Promise<ShowWithCast> {
  interface RawShowWithEmbed extends Show {
    _embedded?: {
      cast?: CastMember[];
    };
  }

  const raw = await fetchJson<RawShowWithEmbed>(`/shows/${id}?embed=cast`, signal);
  const cast = raw._embedded?.cast ?? [];
  const { _embedded: _ignored, ...show } = raw;

  return {
    ...show,
    cast,
  };
}
