import { Minus, Plus } from 'lucide-react';
import { inspirationLimit } from '../../engine/calc/campaign-rules';
import { setInspiration } from '../../engine/commands';
import type { Campaign } from '../../engine/schema';
import { useCommand } from '../commands/command-context';

const stepButton =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn border border-border text-text hover:bg-surface-2 disabled:opacity-40';

/**
 * Ordinary Inspiration (D287): a checkbox by the 2014 rules, a − / + counter when the campaign
 * lets it stack. Points kept after the rule is turned off still show as a counter until spent.
 */
export function InspirationControl({ campaign, points }: { campaign: Campaign; points: number }) {
  const { run } = useCommand();
  const limit = inspirationLimit(campaign);
  if (limit === 1 && points <= 1) {
    return (
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-btn px-2 text-sm text-text">
        <input
          type="checkbox"
          checked={points > 0}
          onChange={(event) => {
            const control = event.currentTarget;
            control.focus();
            run(setInspiration, { inspired: control.checked }, control);
          }}
          className="size-5 accent-accent"
        />
        Inspiration
      </label>
    );
  }
  const change = (count: number) => (event: React.MouseEvent<HTMLButtonElement>) =>
    run(setInspiration, { count }, event.currentTarget);
  return (
    <div role="group" aria-label="Inspiration" className="inline-flex items-center gap-1 text-sm">
      <span className="px-1 text-text">Inspiration</span>
      <button
        type="button"
        aria-label="Spend Inspiration"
        disabled={points === 0}
        onClick={change(points - 1)}
        className={stepButton}
      >
        <Minus size={16} aria-hidden />
      </button>
      <output aria-live="polite" className="min-w-8 text-center font-semibold text-text">
        {points}
        {limit !== null && <span className="text-xs text-text-muted">/{limit}</span>}
      </output>
      <button
        type="button"
        aria-label="Gain Inspiration"
        disabled={limit !== null && points >= limit}
        onClick={change(points + 1)}
        className={stepButton}
      >
        <Plus size={16} aria-hidden />
      </button>
    </div>
  );
}
