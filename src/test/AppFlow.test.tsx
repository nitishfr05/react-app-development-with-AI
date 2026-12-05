import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import * as tvmazeService from '../services/tvmazeService';
import type { Show, ShowWithCast } from '../types/show';

const SAMPLE_SHOWS: Show[] = [
  {
    id: 501,
    name: 'Severance',
    type: 'Scripted',
    language: 'English',
    genres: ['Drama', 'Sci-Fi', 'Thriller'],
    status: 'Running',
    runtime: 55,
    averageRuntime: 55,
    premiered: '2022-02-18',
    ended: null,
    officialSite: 'https://tv.apple.com',
    rating: { average: 8.7 },
    network: null,
    webChannel: { id: 310, name: 'Apple TV+' },
    image: { medium: 'https://example.com/sev.jpg', original: 'https://example.com/sev-lg.jpg' },
    summary: '<p>Employees undergo a surgical procedure to separate work memories.</p>',
  },
  {
    id: 502,
    name: 'Andor',
    type: 'Scripted',
    language: 'English',
    genres: ['Sci-Fi', 'Action'],
    status: 'Running',
    runtime: 50,
    averageRuntime: 50,
    premiered: '2022-09-21',
    ended: null,
    officialSite: null,
    rating: { average: 8.4 },
    network: null,
    webChannel: { id: 287, name: 'Disney+' },
    image: { medium: 'https://example.com/andor.jpg', original: 'https://example.com/andor-lg.jpg' },
    summary: '<p>Cassian Andor embarks on a path toward the rebellion.</p>',
  },
];

const SEVERANCE_DETAILS: ShowWithCast = {
  ...SAMPLE_SHOWS[0],
  cast: [
    {
      person: { id: 1, name: 'Adam Scott', image: null },
      character: { id: 10, name: 'Mark Scout' },
    },
  ],
};

describe('ScreenVault App end-to-end flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('supports search, show details, auth redirect, demo login, and watchlist updates', async () => {
    vi.spyOn(tvmazeService, 'searchShows').mockResolvedValue(SAMPLE_SHOWS);
    vi.spyOn(tvmazeService, 'getShowById').mockResolvedValue(SEVERANCE_DETAILS);

    render(<App />);

    // Initial curated discovery shows render
    expect(await screen.findByText('Severance')).toBeInTheDocument();
    expect(screen.getByText('Andor')).toBeInTheDocument();

    // Unauthenticated save redirects to /auth
    const saveBtn = screen.getByRole('button', { name: 'Save Severance to watchlist' });
    fireEvent.click(saveBtn);
    expect(await screen.findByRole('heading', { name: 'Sign In' })).toBeInTheDocument();

    // Demo login signs in and returns to Discover
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Demo Account' }));
    expect(await screen.findByText('Alex (Demo)')).toBeInTheDocument();
    expect(await screen.findByText('Severance')).toBeInTheDocument();

    // Save Severance to watchlist and open Watchlist page
    fireEvent.click(await screen.findByRole('button', { name: 'Save Severance to watchlist' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Remove Severance from watchlist' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('link', { name: /Watchlist/i }));
    expect(await screen.findByRole('heading', { name: 'Your Watchlist' })).toBeInTheDocument();
    expect(await screen.findByText('Severance')).toBeInTheDocument();

    // Navigate to Show Details from Watchlist
    fireEvent.click(screen.getByRole('link', { name: 'Severance' }));
    expect(await screen.findByText('Adam Scott')).toBeInTheDocument();
    expect(screen.getByText('as Mark Scout')).toBeInTheDocument();
  });
});
