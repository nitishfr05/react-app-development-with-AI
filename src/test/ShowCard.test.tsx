import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ShowCard } from '../components/ShowCard/ShowCard';
import type { Show } from '../types/show';

const MOCK_SHOW: Show = {
  id: 42,
  name: 'Dark Matter',
  type: 'Scripted',
  language: 'English',
  genres: ['Sci-Fi', 'Thriller', 'Drama'],
  status: 'Running',
  runtime: 50,
  averageRuntime: 50,
  premiered: '2024-05-08',
  ended: null,
  officialSite: null,
  rating: { average: 8.2 },
  network: null,
  webChannel: { id: 310, name: 'Apple TV+' },
  image: null,
  summary: '<p>A physicist is abducted into an alternate version of his life.</p>',
};

describe('ShowCard', () => {
  it('renders show metadata, sanitized summary, fallback poster, and handles watchlist toggle', () => {
    const onToggle = vi.fn();

    render(
      <MemoryRouter>
        <ShowCard show={MOCK_SHOW} isSaved={false} onToggleWatchlist={onToggle} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Dark Matter')).toBeInTheDocument();
    expect(screen.getByText('2024')).toBeInTheDocument();
    expect(screen.getByText('Apple TV+')).toBeInTheDocument();
    expect(screen.getByText('★ 8.2')).toBeInTheDocument();
    expect(
      screen.getByText('A physicist is abducted into an alternate version of his life.'),
    ).toBeInTheDocument();
    expect(screen.getByText('No Poster')).toBeInTheDocument();

    const saveBtn = screen.getByRole('button', {
      name: 'Save Dark Matter to watchlist',
    });
    expect(saveBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(saveBtn);
    expect(onToggle).toHaveBeenCalledWith(MOCK_SHOW);
  });
});
