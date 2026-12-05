export interface ShowImage {
  medium: string;
  original: string;
}

export interface ShowRating {
  average: number | null;
}

export interface ShowNetwork {
  id: number;
  name: string;
  country?: {
    name: string;
    code: string;
  } | null;
}

export interface Show {
  id: number;
  name: string;
  type: string;
  language: string | null;
  genres: string[];
  status: string;
  runtime: number | null;
  averageRuntime: number | null;
  premiered: string | null;
  ended: string | null;
  officialSite: string | null;
  rating: ShowRating;
  network: ShowNetwork | null;
  webChannel: ShowNetwork | null;
  image: ShowImage | null;
  summary: string | null;
}

export interface CastMember {
  person: {
    id: number;
    name: string;
    image: ShowImage | null;
  };
  character: {
    id: number;
    name: string;
  };
}

export interface ShowWithCast extends Show {
  cast: CastMember[];
}

export interface TvmazeSearchResult {
  score: number;
  show: Show;
}

export type SortOption = 'relevance' | 'rating' | 'newest' | 'title';
