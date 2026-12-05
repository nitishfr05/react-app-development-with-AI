import type { Show } from '../types/show';
import type { WatchStatus, WatchlistItem } from '../types/watchlist';

const WATCHLIST_KEY_PREFIX = 'screenvault_watchlist_v1_';

function assertUserId(userId: string): void {
  if (!userId || !userId.trim()) {
    throw new Error('User authentication is required to access your watchlist.');
  }
}

function getStorageKey(userId: string): string {
  return `${WATCHLIST_KEY_PREFIX}${userId}`;
}

function readAllItems(userId: string): WatchlistItem[] {
  assertUserId(userId);
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as WatchlistItem[]) : [];
  } catch {
    throw new Error('Unable to read saved watchlist data.');
  }
}

function writeAllItems(userId: string, items: WatchlistItem[]): void {
  assertUserId(userId);
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(items));
  } catch {
    throw new Error('Unable to save changes to your watchlist.');
  }
}

export async function getWatchlist(userId: string): Promise<WatchlistItem[]> {
  const items = readAllItems(userId);
  return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function addToWatchlist(
  userId: string,
  show: Show,
  status: WatchStatus = 'plan_to_watch',
): Promise<WatchlistItem> {
  const items = readAllItems(userId);
  const existing = items.find((entry) => entry.show.id === show.id);

  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const newItem: WatchlistItem = {
    show,
    status,
    personalRating: null,
    notes: '',
    addedAt: now,
    updatedAt: now,
  };

  writeAllItems(userId, [newItem, ...items]);
  return newItem;
}

export async function updateWatchlistItem(
  userId: string,
  showId: number,
  updates: Partial<Pick<WatchlistItem, 'status' | 'personalRating' | 'notes'>>,
): Promise<WatchlistItem> {
  const items = readAllItems(userId);
  const targetIndex = items.findIndex((entry) => entry.show.id === showId);

  if (targetIndex === -1) {
    throw new Error('Show was not found in your watchlist.');
  }

  const updated: WatchlistItem = {
    ...items[targetIndex],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  const nextItems = [...items];
  nextItems[targetIndex] = updated;
  writeAllItems(userId, nextItems);
  return updated;
}

export async function removeFromWatchlist(userId: string, showId: number): Promise<void> {
  const items = readAllItems(userId);
  const filtered = items.filter((entry) => entry.show.id !== showId);
  writeAllItems(userId, filtered);
}
