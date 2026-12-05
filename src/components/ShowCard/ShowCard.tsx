import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Show } from '../../types/show';
import { stripHtml } from '../../utils/sanitizeHtml';
import './ShowCard.css';

interface ShowCardProps {
  show: Show;
  isSaved: boolean;
  onToggleWatchlist: (show: Show) => void;
}

export function ShowCard({ show, isSaved, onToggleWatchlist }: ShowCardProps) {
  const [imageError, setImageError] = useState<boolean>(false);

  const posterUrl = show.image?.medium ?? show.image?.original ?? null;
  const releaseYear = show.premiered ? show.premiered.slice(0, 4) : 'TBA';
  const networkName = show.network?.name || show.webChannel?.name || show.type;
  const ratingValue = show.rating.average;
  const excerpt = stripHtml(show.summary);

  return (
    <article className="show-card">
      <div className="show-card__media">
        <Link to={`/show/${show.id}`} className="show-card__poster-link" aria-label={`View ${show.name} details`}>
          {posterUrl && !imageError ? (
            <img
              src={posterUrl}
              alt={`${show.name} poster`}
              className="show-card__poster"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="show-card__poster-fallback" aria-hidden="true">
              <span>{show.name.slice(0, 2).toUpperCase()}</span>
              <small>No Poster</small>
            </div>
          )}
        </Link>

        <span className="show-card__rating" aria-label={ratingValue ? `Rated ${ratingValue} out of 10` : 'Unrated'}>
          ★ {ratingValue ? ratingValue.toFixed(1) : 'NR'}
        </span>

        <button
          type="button"
          onClick={() => onToggleWatchlist(show)}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${show.name} from watchlist` : `Save ${show.name} to watchlist`}
          className={`show-card__save-btn${isSaved ? ' show-card__save-btn--saved' : ''}`}
          title={isSaved ? 'Saved in Watchlist' : 'Add to Watchlist'}
        >
          {isSaved ? '♥' : '♡'}
        </button>
      </div>

      <div className="show-card__body">
        <div className="show-card__meta">
          <span>{releaseYear}</span>
          <span>•</span>
          <span>{networkName}</span>
        </div>

        <h3 className="show-card__title">
          <Link to={`/show/${show.id}`}>{show.name}</Link>
        </h3>

        {show.genres.length > 0 && (
          <div className="show-card__genres">
            {show.genres.slice(0, 2).map((genre) => (
              <span key={genre} className="show-card__genre-pill">
                {genre}
              </span>
            ))}
          </div>
        )}

        <p className="show-card__summary">
          {excerpt || 'Explore cast, schedule, and series details.'}
        </p>
      </div>
    </article>
  );
}
