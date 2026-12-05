import { useCallback, useMemo, useState } from 'react';
import { useWatchlist } from '../../context/useWatchlist';
import type { WatchStatus, WatchlistFilter } from '../../types/watchlist';
import { computeWatchlistStats, filterWatchlist } from './WatchlistModel';

export function useWatchlistViewModel() {
  const { items, loading, error, refresh, updateItem, removeShow } = useWatchlist();
  const [statusFilter, setStatusFilter] = useState<WatchlistFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [actionError, setActionError] = useState<string | null>(null);

  const stats = useMemo(() => computeWatchlistStats(items), [items]);

  const filteredItems = useMemo(
    () => filterWatchlist(items, statusFilter, searchQuery),
    [items, statusFilter, searchQuery],
  );

  const handleStatusChange = useCallback(
    async (showId: number, status: WatchStatus) => {
      setActionError(null);
      try {
        await updateItem(showId, { status });
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to update watch status.');
      }
    },
    [updateItem],
  );

  const handleRatingChange = useCallback(
    async (showId: number, personalRating: number | null) => {
      setActionError(null);
      try {
        await updateItem(showId, { personalRating });
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to update personal rating.');
      }
    },
    [updateItem],
  );

  const handleNotesSave = useCallback(
    async (showId: number, notes: string) => {
      setActionError(null);
      try {
        await updateItem(showId, { notes });
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to save notes.');
      }
    },
    [updateItem],
  );

  const handleRemove = useCallback(
    async (showId: number) => {
      setActionError(null);
      try {
        await removeShow(showId);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to remove show.');
      }
    },
    [removeShow],
  );

  return {
    items: filteredItems,
    stats,
    loading,
    error: error || actionError,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    refresh,
    handleStatusChange,
    handleRatingChange,
    handleNotesSave,
    handleRemove,
  };
}
