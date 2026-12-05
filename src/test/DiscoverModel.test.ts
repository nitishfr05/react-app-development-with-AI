import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  extractAvailableGenres,
  filterAndSortShows,
  getInitialShows,
  getSearchedShows,
} from '../pages/Discover/DiscoverModel';
import * as tvmazeService from '../services/tvmazeService';
import type { Show } from '../types/show';

function makeShow(overrides: Partial<Show> & { id: number; name: string }): Show {
  return {
    type: 'Scripted',
    language: 'English',
    genres: ['Drama'],
    status: 'Running',
    runtime: 60,
    averageRuntime: 60,
    premiered: '2022-01-01',
    ended: null,
    officialSite: null,
    rating: { average: 8.0 },
    network: { id: 1, name: 'HBO' },
    webChannel: null,
    image: { medium: 'https://example.com/m.jpg', original: 'https://example.com/o.jpg' },
    summary: '<p>Test summary</p>',
    ...overrides,
  };
}

describe('DiscoverModel', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects search queries shorter than 2 characters', async () => {
    await expect(getSearchedShows(' a ')).rejects.toThrow(
      'Please enter at least 2 characters to search.',
    );
  });

  it('trims valid search queries before calling tvmazeService', async () => {
    const spy = vi
      .spyOn(tvmazeService, 'searchShows')
      .mockResolvedValue([makeShow({ id: 10, name: 'Andor' })]);

    const results = await getSearchedShows('  andor  ');
    expect(spy).toHaveBeenCalledWith('andor', undefined);
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('Andor');
  });

  it('deduplicates shows by id across parallel seed searches in getInitialShows', async () => {
    const shared = makeShow({ id: 1, name: 'Shared Show' });
    const uniqueShows = Array.from({ length: 24 }, (_, idx) =>
      makeShow({ id: idx + 2, name: `Show ${idx + 2}` }),
    );

    vi.spyOn(tvmazeService, 'searchShows').mockImplementation(async () => [
      shared,
      ...uniqueShows.slice(0, 8),
    ]);

    const results = await getInitialShows();
    const ids = new Set(results.map((s) => s.id));
    expect(ids.size).toBe(results.length);
    expect(results.length).toBeLessThanOrEqual(20);
  });

  it('extracts sorted unique genres and filters/sorts shows accurately', () => {
    const shows = [
      makeShow({ id: 1, name: 'Zeta', genres: ['Sci-Fi', 'Drama'], rating: { average: 7.5 }, premiered: '2020-05-01' }),
      makeShow({ id: 2, name: 'Alpha', genres: ['Comedy'], rating: { average: 9.1 }, premiered: '2024-02-10' }),
      makeShow({ id: 3, name: 'Beta', genres: ['Drama', 'Crime'], rating: { average: 8.6 }, premiered: '2023-09-12' }),
    ];

    expect(extractAvailableGenres(shows)).toEqual(['Comedy', 'Crime', 'Drama', 'Sci-Fi']);

    const dramaByRating = filterAndSortShows(shows, 'Drama', 'rating');
    expect(dramaByRating.map((s) => s.name)).toEqual(['Beta', 'Zeta']);

    const allByTitle = filterAndSortShows(shows, 'All', 'title');
    expect(allByTitle.map((s) => s.name)).toEqual(['Alpha', 'Beta', 'Zeta']);

    const allByNewest = filterAndSortShows(shows, 'All', 'newest');
    expect(allByNewest.map((s) => s.name)).toEqual(['Alpha', 'Beta', 'Zeta']);
  });
});
