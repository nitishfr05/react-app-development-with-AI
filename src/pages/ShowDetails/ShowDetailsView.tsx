import { Link } from 'react-router-dom';
import { WATCH_STATUS_LABELS, type WatchStatus } from '../../types/watchlist';
import { useShowDetailsViewModel } from './useShowDetailsViewModel';
import './ShowDetailsView.css';

export function ShowDetailsView() {
  const {
    details,
    loading,
    error,
    actionError,
    isSaved,
    watchlistEntry,
    retry,
    handleToggleWatchlist,
    handleStatusChange,
  } = useShowDetailsViewModel();

  if (loading) {
    return (
      <div className="state-panel" role="status">
        <h2>Loading series details...</h2>
        <p>Fetching synopsis, ratings, and cast information.</p>
      </div>
    );
  }

  if (error || !details) {
    return (
      <div className="state-panel" role="alert">
        <h2>Unable to open this series</h2>
        <p>{error || 'Series details could not be found.'}</p>
        <div className="details-error-actions">
          <button type="button" onClick={retry} className="btn btn-primary">
            Retry
          </button>
          <Link to="/" className="btn btn-secondary">
            Back to Discover
          </Link>
        </div>
      </div>
    );
  }

  const { show, cleanSummary, releaseYear, broadcaster, runtimeLabel, topCast } = details;
  const posterUrl = show.image?.original ?? show.image?.medium ?? null;

  return (
    <article className="details-page">
      <Link to="/" className="details-back-link">
        ← Back to Discover
      </Link>

      {actionError && (
        <div className="status-banner" role="alert">
          <span>{actionError}</span>
        </div>
      )}

      <div className="details-hero">
        <div className="details-poster-wrap">
          {posterUrl ? (
            <img src={posterUrl} alt={`${show.name} poster`} className="details-poster" />
          ) : (
            <div className="details-poster-fallback" aria-hidden="true">
              <span>{show.name.slice(0, 2).toUpperCase()}</span>
              <small>No Poster Available</small>
            </div>
          )}
        </div>

        <div className="details-info">
          <div className="details-badges">
            <span className="details-badge details-badge--rating">
              ★ {show.rating.average ? show.rating.average.toFixed(1) : 'NR'}
            </span>
            <span className="details-badge">{show.status}</span>
            <span className="details-badge">{releaseYear}</span>
            {show.language && <span className="details-badge">{show.language}</span>}
          </div>

          <h1 className="details-title">{show.name}</h1>

          {show.genres.length > 0 && (
            <div className="details-genres">
              {show.genres.map((genre) => (
                <span key={genre} className="details-genre-pill">
                  {genre}
                </span>
              ))}
            </div>
          )}

          <p className="details-summary">{cleanSummary}</p>

          <dl className="details-facts">
            <div>
              <dt>Network / Platform</dt>
              <dd>{broadcaster}</dd>
            </div>
            <div>
              <dt>Runtime</dt>
              <dd>{runtimeLabel}</dd>
            </div>
            <div>
              <dt>Premiered</dt>
              <dd>{show.premiered || 'TBA'}</dd>
            </div>
            <div>
              <dt>Format</dt>
              <dd>{show.type}</dd>
            </div>
          </dl>

          <div className="details-actions">
            <button
              type="button"
              onClick={() => void handleToggleWatchlist()}
              className={`btn ${isSaved ? 'btn-danger' : 'btn-primary'}`}
            >
              {isSaved ? '♥ Remove from Watchlist' : '♡ Save to Watchlist'}
            </button>

            {isSaved && watchlistEntry && (
              <label className="details-status-control">
                <span>Watch Status</span>
                <select
                  value={watchlistEntry.status}
                  onChange={(e) => void handleStatusChange(e.target.value as WatchStatus)}
                  aria-label="Update watch status"
                >
                  {(Object.keys(WATCH_STATUS_LABELS) as WatchStatus[]).map((statusKey) => (
                    <option key={statusKey} value={statusKey}>
                      {WATCH_STATUS_LABELS[statusKey]}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {show.officialSite && (
              <a
                href={show.officialSite}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                Official Site ↗
              </a>
            )}
          </div>
        </div>
      </div>

      {topCast.length > 0 && (
        <section className="details-cast" aria-labelledby="cast-heading">
          <h2 id="cast-heading">Featured Cast</h2>
          <div className="cast-grid">
            {topCast.map((member) => (
              <div key={`${member.person.id}-${member.character.id}`} className="cast-card">
                {member.person.image?.medium ? (
                  <img
                    src={member.person.image.medium}
                    alt={member.person.name}
                    className="cast-card__avatar"
                    loading="lazy"
                  />
                ) : (
                  <div className="cast-card__avatar cast-card__avatar--fallback" aria-hidden="true">
                    {member.person.name.slice(0, 1)}
                  </div>
                )}
                <div className="cast-card__meta">
                  <strong>{member.person.name}</strong>
                  <span>as {member.character.name}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
