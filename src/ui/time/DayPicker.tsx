import { useId, useState, type ReactNode } from 'react';
import { MAX_DAY } from '../../engine/clock';
import { inputClass } from '../components/fields';

/** A day typed by hand. The parent says what the chosen day would do. */
export function DayPicker({
  after,
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  preview,
}: {
  /** The chosen day must come after this one; 0 allows every day. */
  after: number;
  initial: number;
  submitLabel: (day: number | undefined) => string;
  onSubmit: (day: number, control: HTMLButtonElement) => void;
  onCancel?: () => void;
  preview?: (day: number) => ReactNode;
}) {
  const id = useId();
  const [text, setText] = useState(String(initial));
  const value = /^\d+$/.test(text.trim()) ? Number(text.trim()) : NaN;
  const error = Number.isNaN(value)
    ? 'Use a whole number.'
    : value <= after
      ? after === 0
        ? 'The first day is Day 1.'
        : `Choose a day after Day ${after}.`
      : value > MAX_DAY
        ? `The last day is Day ${MAX_DAY}.`
        : undefined;
  const day = error ? undefined : value;
  return (
    <form
      className="flex min-w-0 flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const control = event.currentTarget.querySelector<HTMLButtonElement>('[type=submit]');
        if (day !== undefined && control) onSubmit(day, control);
      }}
    >
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-sm text-text-muted">
          Day
        </label>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-invalid={error !== undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={inputClass}
        />
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-warn">
          {error}
        </p>
      )}
      {day !== undefined && preview?.(day)}
      <div className="flex flex-wrap gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 flex-1 rounded-btn border border-border px-3 text-text"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={day === undefined}
          className="min-h-11 flex-1 rounded-btn bg-accent px-3 font-semibold text-bg disabled:opacity-40"
        >
          {submitLabel(day)}
        </button>
      </div>
    </form>
  );
}
