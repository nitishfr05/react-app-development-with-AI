import { ShowCard } from '../../components/ShowCard/ShowCard';
import { ShowSkeleton } from '../../components/ShowSkeleton/ShowSkeleton';
import type { SortOption } from '../../types/show';
import { useDiscoverViewModel } from './useDiscoverViewModel';
import './DiscoverView.css';

export function DiscoverView() {
  const {
    activeQuery,
    isSearchMode,
    shows,
    totalCount,
    loading,
    error,
    actionError,
    availableGenres,
    selectedGenre,
    setSelectedGenre,
    sortBy,
    setSortBy,
    savedIds,
    shuffleDiscovery,
    clearSearch,
    retryLoad,
    handleToggleWatchlist,
  } = useDiscoverViewModel();

  return (
    <section className="discover-page" aria-labelledby="discover-heading">
      <div className="discover-hero">
        <div className="discover-hero__copy">
          <p className="discover-hero__eyebrow">
            {isSearchMode ? 'Search Results' : 'Curated Television Catalog'}
          </p>
          <h1 id="discover-heading" className="discover-hero__title">
            {isSearchMode ? `Results for “${activeQuery}”` : 'Discover Your Next Obsession'}
          </h1>
          <p className="discover-hero__subtitle">
            {isSearchMode
              ? `Showing ${shows.length} of ${totalCount} matching series from TVMaze.`
              : 'Explore trending and classic series, inspect cast details, and organize your personal watchlist.'}
          </p>
        </div>

        <div className="discover-hero__actions">
          {isSearchMode ? (
            <button type="button" onClick={clearSearch} className="btn btn-secondary">
              Back to Curated Picks
            </button>
          ) : (
            <button
              type="button"
              onClick={shuffleDiscovery}
              disabled={loading}
              className="btn btn-secondary"
            >
              ↻ Shuffle Picks
            </button>
          )}
        </div>
      </div>

      {!loading && !error && totalCount > 0 && (
        <div className="discover-toolbar">
          <div className="discover-genres" role="group" aria-label="Filter by genre">
            <button
              type="button"
              onClick={() => setSelectedGenre('All')}
              className={`genre-pill ${selectedGenre === 'All' ? 'genre-pill--active' : ''}`}
            >
              All ({totalCount})
            </button>
            {availableGenres.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => setSelectedGenre(genre)}
                className={`genre-pill ${selectedGenre === genre ? 'genre-pill--active' : ''}`}
              >
                {genre}
              </button>
            ))}
          </div>

          <div className="discover-sort">
            <label htmlFor="discover-sort-select" className="discover-sort__label">
              Sort by
            </label>
            <select
              id="discover-sort-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="discover-sort__select"
            >
              <option value="relevance">Relevance</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Premiere</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>
      )}

      {actionError && (
        <div className="alert-error" role="alert">
          <span>{actionError}</span>
        </div>
      )}

      {error && (
        <div className="alert-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={retryLoad} className="btn btn-secondary">
            Try Again
          </button>
        </div>
      )}

      {loading ? (
        <ShowSkeleton count={10} />
      ) : !error && shows.length === 0 ? (
        <div className="discover-empty">
          <h2>No series matched your selection</h2>
          <p>
            {isSearchMode
              ? 'Try another title or clear your search to browse curated recommendations.'
              : 'No shows match the active genre filter. Try selecting All genres.'}
          </p>
          {isSearchMode ? (
            <button type="button" onClick={clearSearch} className="btn btn-primary">
              Browse Curated Shows
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSelectedGenre('All')}
              className="btn btn-primary"
            >
              Reset Genre Filter
            </button>
          )}
        </div>
      ) : (
        <div className="shows-grid">
          {shows.map((show) => (
            <ShowCard
              key={show.id}
              show={show}
              isSaved={savedIds.has(show.id)}
              onToggleWatchlist={handleToggleWatchlist}
            />
          ))}
        </div>
      )}
    </section>
  );
}
