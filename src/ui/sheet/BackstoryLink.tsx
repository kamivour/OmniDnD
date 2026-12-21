import { Link } from 'react-router';
import { Feather } from 'lucide-react';
import { backstoryPreview } from './backstory-preview';

/** Sheet identity row: a short preview of the backstory and a link to the full story (M56 T3). */
export function BackstoryLink({
  backstory,
  to,
  readOnly = false,
}: {
  backstory?: string;
  to: string;
  readOnly?: boolean;
}) {
  const preview = backstoryPreview(backstory);
  if (!preview && readOnly) return null;
  return (
    <div className="flex min-w-0 flex-col gap-1 border-t border-border pt-3 text-sm">
      <p className="text-xs text-text-muted">Backstory</p>
      {preview && <p className="line-clamp-2 wrap-anywhere text-text">{preview}</p>}
      <Link
        to={to}
        className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-btn text-accent hover:underline"
      >
        <Feather size={16} aria-hidden />
        {preview ? 'Read more' : 'Add backstory'}
      </Link>
    </div>
  );
}
