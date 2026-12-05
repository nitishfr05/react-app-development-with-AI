import { getShowById } from '../../services/tvmazeService';
import type { ShowWithCast } from '../../types/show';
import { stripHtml } from '../../utils/sanitizeHtml';

export interface ShowDetailsPresentation {
  show: ShowWithCast;
  cleanSummary: string;
  releaseYear: string;
  broadcaster: string;
  runtimeLabel: string;
  topCast: ShowWithCast['cast'];
}

export async function loadShowDetails(
  rawId: string | undefined,
  signal?: AbortSignal,
): Promise<ShowDetailsPresentation> {
  const numericId = Number(rawId);
  if (!rawId || !Number.isInteger(numericId) || numericId <= 0) {
    throw new Error('Invalid show identifier.');
  }

  const show = await getShowById(numericId, signal);

  return {
    show,
    cleanSummary: stripHtml(show.summary) || 'No synopsis is currently available for this series.',
    releaseYear: show.premiered ? show.premiered.slice(0, 4) : 'TBA',
    broadcaster: show.network?.name || show.webChannel?.name || 'Independent / Streaming',
    runtimeLabel: show.runtime
      ? `${show.runtime} min`
      : show.averageRuntime
        ? `${show.averageRuntime} min avg`
        : 'Varies',
    topCast: show.cast.slice(0, 12),
  };
}
