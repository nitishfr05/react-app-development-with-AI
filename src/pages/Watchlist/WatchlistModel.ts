import {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
  updateWatchlistItem,
} from '../../services/watchlistService';
import type { Show } from '../../types/show';
import type { WatchStatus, WatchlistFilter, WatchlistItem } from '../../types/watchlist';

export interface WatchlistStats {
  total: number;
  planToWatch: number;
  watching: number;
  completed: number;
}

export async function loadWatchlist(userId: string): Promise<WatchlistItem[]> {
  return getWatchlist(userId);
}

export async function saveWatchlistShow(
  userId: string,
  show: Show,
  status: WatchStatus = 'plan_to_watch',
): Promise<WatchlistItem> {
  return addToWatchlist(userId, show, status);
}

export async function updateWatchlistEntry(
  userId: string,
  showId: number,
  updates: Partial<Pick<WatchlistItem, 'status' | 'personalRating' | 'notes'>>,
): Promise<WatchlistItem> {
  if (
    updates.personalRating !== undefined &&
    updates.personalRating !== null &&
    (updates.personalRating < 1 || updates.personalRating > 5)
  ) {
    throw new Error('Personal rating must be between 1 and 5 stars.');
  }

  return updateWatchlistItem(userId, showId, {
    ...updates,
    notes: updates.notes !== undefined ? updates.notes.trim() : undefined,
  });
}

export async function deleteWatchlistShow(userId: string, showId: number): Promise<void> {
  return removeFromWatchlist(userId, showId);
}

export function filterWatchlist(
  items: WatchlistItem[],
  filter: WatchlistFilter,
  query: string,
): WatchlistItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((item) => {
    const matchesStatus = filter === 'all' || item.status === filter;
    if (!matchesStatus) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const nameMatch = item.show.name.toLowerCase().includes(normalizedQuery);
    const genreMatch = item.show.genres.some((g) => g.toLowerCase().includes(normalizedQuery));
    const notesMatch = item.notes.toLowerCase().includes(normalizedQuery);
    return nameMatch || genreMatch || notesMatch;
  });
}

export function computeWatchlistStats(items: WatchlistItem[]): WatchlistStats {
  return items.reduce<WatchlistStats>(
    (acc, item) => {
      acc.total += 1;
      if (item.status === 'plan_to_watch') acc.planToWatch += 1;
      if (item.status === 'watching') acc.watching += 1;
      if (item.status === 'completed') acc.completed += 1;
      return acc;
    },
    { total: 0, planToWatch: 0, watching: 0, completed: 0 },
  );
}
