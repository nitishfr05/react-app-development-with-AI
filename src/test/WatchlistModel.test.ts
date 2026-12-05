import { describe, expect, it } from 'vitest';
import {
  computeWatchlistStats,
  deleteWatchlistShow,
  filterWatchlist,
  loadWatchlist,
  saveWatchlistShow,
  updateWatchlistEntry,
} from '../pages/Watchlist/WatchlistModel';
import type { Show } from '../types/show';

const SAMPLE_SHOW: Show = {
  id: 101,
  name: 'Severance',
  type: 'Scripted',
  language: 'English',
  genres: ['Drama', 'Thriller', 'Sci-Fi'],
  status: 'Running',
  runtime: 55,
  averageRuntime: 55,
  premiered: '2022-02-18',
  ended: null,
  officialSite: null,
  rating: { average: 8.7 },
  network: null,
  webChannel: { id: 310, name: 'Apple TV+' },
  image: null,
  summary: '<p>Workplace thriller.</p>',
};

describe('WatchlistModel', () => {
  it('saves, updates, filters, computes stats, and deletes per-user watchlist entries', async () => {
    const userId = 'user-123';
    await saveWatchlistShow(userId, SAMPLE_SHOW, 'plan_to_watch');

    let list = await loadWatchlist(userId);
    expect(list).toHaveLength(1);
    expect(list[0].status).toBe('plan_to_watch');

    await updateWatchlistEntry(userId, SAMPLE_SHOW.id, {
      status: 'watching',
      personalRating: 5,
      notes: '  Episode 4 is incredible  ',
    });

    list = await loadWatchlist(userId);
    expect(list[0].status).toBe('watching');
    expect(list[0].personalRating).toBe(5);
    expect(list[0].notes).toBe('Episode 4 is incredible');

    expect(computeWatchlistStats(list)).toEqual({
      total: 1,
      planToWatch: 0,
      watching: 1,
      completed: 0,
    });

    expect(filterWatchlist(list, 'watching', 'incredible')).toHaveLength(1);
    expect(filterWatchlist(list, 'completed', '')).toHaveLength(0);

    await expect(
      updateWatchlistEntry(userId, SAMPLE_SHOW.id, { personalRating: 7 }),
    ).rejects.toThrow('Personal rating must be between 1 and 5 stars.');

    await deleteWatchlistShow(userId, SAMPLE_SHOW.id);
    expect(await loadWatchlist(userId)).toHaveLength(0);
  });
});
