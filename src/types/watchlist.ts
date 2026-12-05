import type { Show } from './show';

export type WatchStatus = 'plan_to_watch' | 'watching' | 'completed';

export interface WatchlistItem {
  show: Show;
  status: WatchStatus;
  personalRating: number | null;
  notes: string;
  addedAt: string;
  updatedAt: string;
}

export type WatchlistFilter = 'all' | WatchStatus;

export const WATCH_STATUS_LABELS: Record<WatchStatus, string> = {
  plan_to_watch: 'Plan to Watch',
  watching: 'Watching',
  completed: 'Completed',
};
