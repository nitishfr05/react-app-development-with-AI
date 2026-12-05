import './ShowSkeleton.css';

interface ShowSkeletonProps {
  count?: number;
}

export function ShowSkeleton({ count = 10 }: ShowSkeletonProps) {
  return (
    <div className="show-skeleton-grid" aria-label="Loading shows" role="status">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="show-skeleton-card">
          <div className="show-skeleton-card__media" />
          <div className="show-skeleton-card__body">
            <div className="show-skeleton-card__line show-skeleton-card__line--short" />
            <div className="show-skeleton-card__line show-skeleton-card__line--title" />
            <div className="show-skeleton-card__line" />
          </div>
        </div>
      ))}
    </div>
  );
}
