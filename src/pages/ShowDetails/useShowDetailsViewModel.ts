import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { useWatchlist } from '../../context/useWatchlist';
import type { WatchStatus } from '../../types/watchlist';
import { loadShowDetails, type ShowDetailsPresentation } from './ShowDetailsModel';

interface DetailsFetchState {
  requestKey: string;
  details: ShowDetailsPresentation | null;
  error: string | null;
}

export function useShowDetailsViewModel() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, savedIds, toggleShow, updateItem } = useWatchlist();

  const [retryCount, setRetryCount] = useState<number>(0);
  const [actionError, setActionError] = useState<string | null>(null);

  const requestKey = `${id ?? ''}|${retryCount}`;
  const [fetchState, setFetchState] = useState<DetailsFetchState>({
    requestKey: '',
    details: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    loadShowDetails(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setFetchState({ requestKey, details: data, error: null });
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (!controller.signal.aborted) {
          setFetchState({
            requestKey,
            details: null,
            error: err instanceof Error ? err.message : 'Unable to load show details.',
          });
        }
      });

    return () => {
      controller.abort();
    };
  }, [id, requestKey]);

  const loading = fetchState.requestKey !== requestKey;
  const details = loading ? null : fetchState.details;
  const error = loading ? null : fetchState.error;

  const showId = details?.show.id ?? null;
  const isSaved = showId !== null && savedIds.has(showId);
  const watchlistEntry =
    showId !== null ? items.find((entry) => entry.show.id === showId) ?? null : null;

  const retry = useCallback(() => {
    setActionError(null);
    setRetryCount((prev) => prev + 1);
  }, []);

  const handleToggleWatchlist = useCallback(async () => {
    if (!details) {
      return;
    }

    if (!user) {
      navigate('/auth', { state: { from: location.pathname } });
      return;
    }

    setActionError(null);
    try {
      await toggleShow(details.show);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update watchlist.');
    }
  }, [details, user, navigate, location.pathname, toggleShow]);

  const handleStatusChange = useCallback(
    async (status: WatchStatus) => {
      if (!details || !user) {
        return;
      }
      setActionError(null);
      try {
        await updateItem(details.show.id, { status });
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Unable to update watch status.');
      }
    },
    [details, user, updateItem],
  );

  return {
    details,
    loading,
    error,
    actionError,
    isSaved,
    watchlistEntry,
    retry,
    handleToggleWatchlist,
    handleStatusChange,
  };
}
