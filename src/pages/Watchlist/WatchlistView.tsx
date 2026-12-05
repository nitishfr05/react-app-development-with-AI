import { useState } from 'react';
import { Link } from 'react-router-dom';
import { WATCH_STATUS_LABELS, type WatchStatus, type WatchlistFilter } from '../../types/watchlist';
import { useWatchlistViewModel } from './useWatchlistViewModel';
import './WatchlistView.css';

const FILTER_TABS: { key: WatchlistFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'plan_to_watch', label: 'Plan to Watch' },
  { key: 'watching', label: 'Watching' },
  { key: 'completed', label: 'Completed' },
];

export function WatchlistView() {
  const {
    items,
    stats,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    refresh,
    handleStatusChange,
    handleRatingChange,
    handleNotesSave,
    handleRemove,
  } = useWatchlistViewModel();

  const [draftNotes, setDraftNotes] = useState<Record<number, string>>({});

  return (
    <section className="watchlist-page" aria-labelledby="watchlist-heading">
      <div className="watchlist-header">
        <div>
          <p className="watchlist-header__eyebrow">Personal Collection</p>
          <h1 id="watchlist-heading" className="watchlist-header__title">
            Your Watchlist
          </h1>
          <p className="watchlist-header__subtitle">
            Track watch progress, rate shows out of 5 stars, and keep quick viewing notes.
          </p>
        </div>

        <div className="watchlist-stats" aria-label="Watchlist summary">
          <div className="watchlist-stat">
            <strong>{stats.total}</strong>
            <span>Total</span>
          </div>
          <div className="watchlist-stat">
            <strong>{stats.watching}</strong>
            <span>Watching</span>
          </div>
          <div className="watchlist-stat">
            <strong>{stats.completed}</strong>
            <span>Completed</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="status-banner" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => void refresh()} className="btn btn-ghost">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="state-panel" role="status">
          <h2>Loading your watchlist...</h2>
          <p>Fetching your saved series and viewing notes.</p>
        </div>
      ) : stats.total === 0 ? (
        <div className="state-panel">
          <h2>Your watchlist is empty</h2>
          <p>
            Save series from the Discover catalog to keep track of what you want to watch next.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Series
          </Link>
        </div>
      ) : (
        <>
          <div className="watchlist-controls">
            <div className="watchlist-tabs" role="tablist" aria-label="Filter watchlist by status">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`genre-pill${statusFilter === tab.key ? ' genre-pill--active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter saved shows or notes..."
              aria-label="Filter saved shows"
              className="watchlist-filter-input"
            />
          </div>

          {items.length === 0 ? (
            <div className="state-panel">
              <h2>No saved shows match this filter</h2>
              <p>Try switching status tabs or clearing your filter search.</p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="btn btn-secondary"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="watchlist-list">
              {items.map((entry) => {
                const currentNote = draftNotes[entry.show.id] ?? entry.notes;
                const isNoteDirty = currentNote.trim() !== entry.notes;

                return (
                  <article key={entry.show.id} className="watchlist-row">
                    <Link to={`/show/${entry.show.id}`} className="watchlist-row__poster-link">
                      {entry.show.image?.medium ? (
                        <img
                          src={entry.show.image.medium}
                          alt={`${entry.show.name} poster`}
                          className="watchlist-row__poster"
                        />
                      ) : (
                        <div className="watchlist-row__poster-fallback">
                          {entry.show.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </Link>

                    <div className="watchlist-row__content">
                      <div className="watchlist-row__top">
                        <div>
                          <h2 className="watchlist-row__title">
                            <Link to={`/show/${entry.show.id}`}>{entry.show.name}</Link>
                          </h2>
                          <p className="watchlist-row__meta">
                            {entry.show.premiered?.slice(0, 4) || 'TBA'} •{' '}
                            {entry.show.genres.slice(0, 3).join(', ') || entry.show.type}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleRemove(entry.show.id)}
                          className="btn btn-danger"
                          aria-label={`Remove ${entry.show.name} from watchlist`}
                        >
                          Remove
                        </button>
                      </div>

                      <div className="watchlist-row__controls">
                        <label className="watchlist-field">
                          <span>Status</span>
                          <select
                            value={entry.status}
                            onChange={(e) =>
                              void handleStatusChange(entry.show.id, e.target.value as WatchStatus)
                            }
                          >
                            {(Object.keys(WATCH_STATUS_LABELS) as WatchStatus[]).map((statusKey) => (
                              <option key={statusKey} value={statusKey}>
                                {WATCH_STATUS_LABELS[statusKey]}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div className="watchlist-field">
                          <span>Your Rating</span>
                          <div className="star-rating" role="group" aria-label={`Rate ${entry.show.name}`}>
                            {[1, 2, 3, 4, 5].map((star) => {
                              const active = (entry.personalRating ?? 0) >= star;
                              return (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() =>
                                    void handleRatingChange(
                                      entry.show.id,
                                      entry.personalRating === star ? null : star,
                                    )
                                  }
                                  className={`star-btn${active ? ' star-btn--active' : ''}`}
                                  aria-label={`Rate ${star} out of 5 stars`}
                                  aria-pressed={entry.personalRating === star}
                                >
                                  ★
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="watchlist-notes">
                        <input
                          type="text"
                          value={currentNote}
                          onChange={(e) =>
                            setDraftNotes((prev) => ({
                              ...prev,
                              [entry.show.id]: e.target.value,
                            }))
                          }
                          placeholder="Add a personal note (e.g., Finished Season 2, great finale)..."
                          aria-label={`Notes for ${entry.show.name}`}
                        />
                        {isNoteDirty && (
                          <button
                            type="button"
                            onClick={() => void handleNotesSave(entry.show.id, currentNote)}
                            className="btn btn-primary"
                          >
                            Save Note
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
