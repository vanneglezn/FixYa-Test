import { Star } from 'lucide-react';

export function RatingStars({ value = 0, count }) {
  const rating = Number(value) || 0;
  return (
    <div className="flex items-center gap-1 text-sm font-bold text-slate-700">
      <div className="flex text-accent-500">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} className={`h-4 w-4 ${star <= Math.round(rating) ? 'fill-current' : ''}`} />
        ))}
      </div>
      <span>{rating.toFixed(1)}</span>
      {count ? <span className="font-medium text-slate-400">({count})</span> : null}
    </div>
  );
}
