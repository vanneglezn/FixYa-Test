import { Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Logo({ compact = false }) {
  return (
    <Link to="/" className="flex items-center gap-2 text-ink">
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-600 text-white shadow-soft">
        <Wrench className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="text-xl font-black tracking-normal">
          Fix<span className="text-accent-500">Ya</span>
        </span>
      )}
    </Link>
  );
}
