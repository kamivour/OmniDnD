import { useId, useRef, useState } from 'react';
import { startCombat } from '../../engine/commands';
import { useCommand, type CommandFocusTarget } from '../commands/command-context';
import { cx } from '../cx';
import { signed } from '../format';
import { useCharacter } from '../hooks/useCharacter';

/** Rolling initiative starts the fight; the roll is optional and turn tracking stays optional. */
export function CombatStart({
  returnFocusTo,
  onStarted,
  className,
}: {
  returnFocusTo?: CommandFocusTarget;
  onStarted?: () => void;
  className?: string;
}) {
  const { sheet } = useCharacter();
  const { run } = useCommand();
  const id = useId();
  const container = useRef<HTMLFormElement>(null);
  const [roll, setRoll] = useState('');
  const [error, setError] = useState<string | null>(null);
  const start = () => {
    setError(null);
    const text = roll.trim();
    if (text !== '' && !/^\d{1,2}$/.test(text)) {
      setError('Enter the d20 you rolled, 1–20, or leave it blank');
      return;
    }
    const result = run(
      startCombat,
      text === '' ? null : { roll: Number(text) },
      returnFocusTo ?? container.current ?? undefined,
      onStarted,
    );
    if (result.result === 'blocked') setError(result.reasons.join(' · '));
  };
  return (
    <form
      ref={container}
      aria-label="Start combat"
      onSubmit={(event) => {
        event.preventDefault();
        start();
      }}
      className={cx('flex min-w-0 flex-wrap items-end gap-2', className)}
    >
      <label htmlFor={`${id}-roll`} className="flex min-w-0 flex-col gap-1 text-xs text-text-muted">
        Initiative d20 ({signed(sheet.initiative.value)} added)
        <input
          id={`${id}-roll`}
          inputMode="numeric"
          maxLength={2}
          placeholder="Optional"
          value={roll}
          onChange={(event) => setRoll(event.target.value)}
          className="min-h-11 w-28 rounded-btn border border-border bg-surface px-3 text-base text-text placeholder:text-text-muted focus:border-accent"
        />
      </label>
      <button type="submit" className="min-h-11 rounded-btn bg-accent px-4 font-semibold text-bg">
        Start combat
      </button>
      {error && (
        <p role="alert" className="basis-full text-sm text-warn">
          {error}
        </p>
      )}
    </form>
  );
}
