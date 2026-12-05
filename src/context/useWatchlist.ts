import { createContext, useContext } from 'react';
import type { Show } from '../types/show';
import type { WatchlistItem } from '../types/watchlist';

export interface WatchlistContextValue {
  items: WatchlistItem[];
  savedIds: Set<number>;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  toggleShow: (show: Show) => Promise<boolean>;
  updateItem: (
    showId: number,
    updates: Partial<Pick<WatchlistItem, 'status' | 'personalRating' | 'notes'>>,
  ) => Promise<void>;
  removeShow: (showId: number) => Promise<void>;
}

export const WatchlistContext = createContext<WatchlistContextValue | undefined>(undefined);

export function useWatchlist(): WatchlistContextValue {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used inside a WatchlistProvider.');
  }
  return context;
}
