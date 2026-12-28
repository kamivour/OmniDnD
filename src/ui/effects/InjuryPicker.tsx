import { useStore } from 'zustand';
import { INJURIES } from '../../data/injuries';
import { addEffect } from '../../engine/commands';
import { useCommand } from '../commands/command-context';
import { Sheet } from '../components/Sheet';
import { storageStatusStore } from '../../state/persistence';
import { effectImpact } from './effects-model';

/** The DM decides when an injury happens; the player taps the row their d20 landed on. */
export function InjuryPicker({
  onClose,
  returnFocusTo,
}: {
  onClose: () => void;
  returnFocusTo: () => HTMLElement | null;
}) {
  const { run, warningOpen } = useCommand();
  const conflict = useStore(storageStatusStore, (status) => status.conflict);
  return (
    <Sheet
      open
      onOpenChange={(open) => !open && onClose()}
      title="Add injury"
      description="Optional rule: when your DM calls for one, roll a d20 and tap the result."
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        returnFocusTo()?.focus();
      }}
    >
      <ul className="flex min-w-0 flex-col gap-2">
        {INJURIES.map(({ roll: [min, max], effect }) => (
          <li key={effect.name}>
            <button
              type="button"
              disabled={conflict || warningOpen}
              onClick={() => run(addEffect, { ...effect, injury: true }, returnFocusTo, onClose)}
              className="flex min-h-11 w-full min-w-0 items-start gap-3 rounded-card border border-border bg-surface px-3 py-2 text-left disabled:opacity-50"
            >
              <span className="w-12 shrink-0 text-sm text-accent">
                {min === max ? min : `${min}–${max}`}
              </span>
              <span className="min-w-0 flex-1 text-sm wrap-anywhere text-text">
                {effect.name}
                {effectImpact({ conditions: [], modifiers: [], ...effect }, () => undefined).map(
                  (line) => (
                    <span key={line} className="block text-xs text-text">
                      {line}
                    </span>
                  ),
                )}
                <span className="block text-xs text-text-muted">{effect.note}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
