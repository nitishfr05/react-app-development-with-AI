import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { useWatchlist } from '../../context/useWatchlist';
import type { Show, SortOption } from '../../types/show';
import {
  extractAvailableGenres,
  filterAndSortShows,
  getInitialShows,
  getSearchedShows,
} from './DiscoverModel';

interface FetchState {
  requestKey: string;
  shows: Show[];
  error: string | null;
}

const EMPTY_SHOWS: Show[] = [];

export function useDiscoverViewModel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { savedIds, toggleShow } = useWatchlist();

  const urlQuery = searchParams.get('q') ?? '';
  const [refreshSeed, setRefreshSeed] = useState<number>(0);
  const [genreSelection, setGenreSelection] = useState<{ key: string; genre: string }>({
    key: '',
    genre: 'All',
  });
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [actionError, setActionError] = useState<string | null>(null);

  const requestKey = `${urlQuery.trim()}|${refreshSeed}|${location.key}`;
  const [fetchState, setFetchState] = useState<FetchState>({
    requestKey: '',
    shows: [],
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    const trimmed = urlQuery.trim();
    const fetcher = trimmed
      ? getSearchedShows(trimmed, controller.signal)
      : getInitialShows(controller.signal);

    fetcher
      .then((results) => {
        if (!controller.signal.aborted) {
          setFetchState({ requestKey, shows: results, error: null });
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (!controller.signal.aborted) {
          setFetchState({
            requestKey,
            shows: [],
            error: err instanceof Error ? err.message : 'Unable to fetch shows right now.',
          });
        }
      });

    return () => {
      controller.abort();
    };
  }, [urlQuery, requestKey]);

  const loading = fetchState.requestKey !== requestKey;
  const shows = loading ? EMPTY_SHOWS : fetchState.shows;
  const error = loading ? null : fetchState.error;
  const selectedGenre = genreSelection.key === requestKey ? genreSelection.genre : 'All';

  const setSelectedGenre = (genre: string) => {
    setGenreSelection({ key: requestKey, genre });
  };

  const shuffleDiscovery = () => {
    setActionError(null);
    if (urlQuery) {
      setSearchParams({});
    } else {
      setRefreshSeed((prev) => prev + 1);
    }
  };

  const clearSearch = () => {
    setActionError(null);
    setSearchParams({});
  };

  const retryLoad = () => {
    setActionError(null);
    setRefreshSeed((prev) => prev + 1);
  };

  const availableGenres = useMemo(() => extractAvailableGenres(shows), [shows]);

  const visibleShows = useMemo(
    () => filterAndSortShows(shows, selectedGenre, sortBy),
    [shows, selectedGenre, sortBy],
  );

  const handleToggleWatchlist = async (show: Show) => {
    if (!user) {
      navigate('/auth', {
        state: { from: `${location.pathname}${location.search}` },
      });
      return;
    }

    setActionError(null);
    try {
      await toggleShow(show);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update watchlist.');
    }
  };

  return {
    activeQuery: urlQuery.trim(),
    isSearchMode: urlQuery.trim().length > 0,
    shows: visibleShows,
    totalCount: shows.length,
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
  };
}
