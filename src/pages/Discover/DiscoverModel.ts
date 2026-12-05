import { searchShows } from '../../services/tvmazeService';
import type { Show, SortOption } from '../../types/show';
import { shuffleArray } from '../../utils/shuffle';

export const SEED_TOPICS = [
  'batman',
  'mystery',
  'star',
  'sherlock',
  'planet',
  'dragon',
  'space',
  'detective',
  'thriller',
  'cyber',
  'doctor',
  'crown',
  'marvel',
  'dark',
  'comedy',
] as const;

const DISCOVERY_LIMIT = 20;
const SEED_BATCH_SIZE = 4;

export async function getInitialShows(signal?: AbortSignal): Promise<Show[]> {
  const selectedTopics = shuffleArray(SEED_TOPICS).slice(0, SEED_BATCH_SIZE);
  const batches = await Promise.all(
    selectedTopics.map((topic) => searchShows(topic, signal)),
  );

  const uniqueById = new Map<number, Show>();
  for (const batch of batches) {
    for (const show of batch) {
      if (!uniqueById.has(show.id)) {
        uniqueById.set(show.id, show);
      }
    }
  }

  const allUnique = Array.from(uniqueById.values());
  const withPosters = allUnique.filter((show) => Boolean(show.image?.medium));
  const pool = withPosters.length >= DISCOVERY_LIMIT ? withPosters : allUnique;

  return shuffleArray(pool).slice(0, DISCOVERY_LIMIT);
}

export async function getSearchedShows(
  rawQuery: string,
  signal?: AbortSignal,
): Promise<Show[]> {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2) {
    throw new Error('Please enter at least 2 characters to search.');
  }

  return searchShows(trimmed, signal);
}

export function extractAvailableGenres(shows: Show[]): string[] {
  const genreSet = new Set<string>();
  for (const show of shows) {
    for (const genre of show.genres) {
      genreSet.add(genre);
    }
  }
  return Array.from(genreSet).sort((a, b) => a.localeCompare(b));
}

export function filterAndSortShows(
  shows: Show[],
  selectedGenre: string,
  sortBy: SortOption,
): Show[] {
  const filtered =
    selectedGenre === 'All'
      ? shows
      : shows.filter((show) => show.genres.includes(selectedGenre));

  if (sortBy === 'relevance') {
    return filtered;
  }

  const sorted = [...filtered];
  if (sortBy === 'rating') {
    sorted.sort((a, b) => (b.rating.average ?? -1) - (a.rating.average ?? -1));
  } else if (sortBy === 'newest') {
    sorted.sort((a, b) => (b.premiered ?? '').localeCompare(a.premiered ?? ''));
  } else if (sortBy === 'title') {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  }

  return sorted;
}
