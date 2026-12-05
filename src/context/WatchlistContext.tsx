import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  deleteWatchlistShow,
  loadWatchlist,
  saveWatchlistShow,
  updateWatchlistEntry,
} from '../pages/Watchlist/WatchlistModel';
import type { Show } from '../types/show';
import type { WatchlistItem } from '../types/watchlist';
import { useAuth } from './useAuth';
import { WatchlistContext, type WatchlistContextValue } from './useWatchlist';

interface WatchlistProviderProps {
  children: ReactNode;
}

interface WatchlistLoadState {
  key: string;
  items: WatchlistItem[];
  error: string | null;
}

export function WatchlistProvider({ children }: WatchlistProviderProps) {
  const { user } = useAuth();
  const [refreshNonce, setRefreshNonce] = useState<number>(0);
  const [actionError, setActionError] = useState<string | null>(null);

  const activeKey = user ? `${user.uid}:${refreshNonce}` : 'guest';
  const [loadState, setLoadState] = useState<WatchlistLoadState>({
    key: 'guest',
    items: [],
    error: null,
  });

  useEffect(() => {
    if (!user) {
      return;
    }

    let cancelled = false;
    loadWatchlist(user.uid)
      .then((loaded) => {
        if (!cancelled) {
          setLoadState({ key: activeKey, items: loaded, error: null });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadState({
            key: activeKey,
            items: [],
            error: err instanceof Error ? err.message : 'Failed to load your watchlist.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, activeKey]);

  const items = useMemo(
    () => (user ? loadState.items : []),
    [user, loadState.items],
  );
  const loading = Boolean(user) && loadState.key !== activeKey;
  const error = user ? (actionError ?? loadState.error) : null;

  const refresh = useCallback(() => {
    setActionError(null);
    setRefreshNonce((prev) => prev + 1);
  }, []);

  const savedIds = useMemo(() => new Set(items.map((entry) => entry.show.id)), [items]);

  const toggleShow = useCallback(
    async (show: Show): Promise<boolean> => {
      if (!user) {
        throw new Error('Authentication required.');
      }

      const isSaved = savedIds.has(show.id);
      setActionError(null);

      try {
        if (isSaved) {
          await deleteWatchlistShow(user.uid, show.id);
          setLoadState((prev) => ({
            ...prev,
            items: prev.items.filter((entry) => entry.show.id !== show.id),
          }));
          return false;
        }

        const added = await saveWatchlistShow(user.uid, show, 'plan_to_watch');
        setLoadState((prev) => ({
          ...prev,
          items: [added, ...prev.items.filter((entry) => entry.show.id !== show.id)],
        }));
        return true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update watchlist.';
        setActionError(msg);
        throw err;
      }
    },
    [user, savedIds],
  );

  const updateItem = useCallback(
    async (
      showId: number,
      updates: Partial<Pick<WatchlistItem, 'status' | 'personalRating' | 'notes'>>,
    ) => {
      if (!user) {
        throw new Error('Authentication required.');
      }

      setActionError(null);
      const updated = await updateWatchlistEntry(user.uid, showId, updates);
      setLoadState((prev) => ({
        ...prev,
        items: prev.items.map((entry) => (entry.show.id === showId ? updated : entry)),
      }));
    },
    [user],
  );

  const removeShow = useCallback(
    async (showId: number) => {
      if (!user) {
        throw new Error('Authentication required.');
      }

      setActionError(null);
      await deleteWatchlistShow(user.uid, showId);
      setLoadState((prev) => ({
        ...prev,
        items: prev.items.filter((entry) => entry.show.id !== showId),
      }));
    },
    [user],
  );

  const value = useMemo<WatchlistContextValue>(
    () => ({
      items,
      savedIds,
      loading,
      error,
      refresh,
      toggleShow,
      updateItem,
      removeShow,
    }),
    [items, savedIds, loading, error, refresh, toggleShow, updateItem, removeShow],
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}
