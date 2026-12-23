import { useId, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { CURRENCY_UNITS, type CurrencyUnit } from '../../engine/calc/currency';
import {
  dueUpkeep,
  UPKEEP_PERIOD_LABEL,
  UPKEEP_PERIOD_SECONDS,
  upkeepLabel,
  upkeepOffers,
  type UpkeepPeriod,
} from '../../engine/calc/upkeep';
import { dayNumber, formatClock } from '../../engine/clock';
import { addUpkeep, editUpkeep, payUpkeep, removeUpkeep, skipUpkeep } from '../../engine/commands';
import type { Upkeep } from '../../engine/schema';
import { storageStatusStore } from '../../state/persistence';
import { useCommand } from '../commands/command-context';
import { inputClass } from '../components/fields';
import { useCharacter } from '../hooks/useCharacter';
import { useDismissed } from '../todo/dismissed';
import { parseWholeCount } from './whole-count';

export const UPKEEP_ID = 'upkeep';
const button = 'min-h-11 rounded-btn border border-border px-3 text-sm disabled:opacity-40';
const PERIODS: UpkeepPeriod[] = ['day', 'week', 'month'];
const offerKey = (featureId: string) => `upkeep-offer:${featureId}`;

function dueText(count: number, upkeep: Upkeep): string {
  const cost = `${upkeep.amount} ${upkeep.unit}`;
  return count > 1 ? `${count} payments due: ${cost} each` : `Due: ${cost}`;
}

/** Pay or Skip for one cost; nothing is ever paid without the player pressing Pay. */
function PayOrSkip({ upkeep, label }: { upkeep: Upkeep; label: string }) {
  const { run } = useCommand();
  const conflict = useStore(storageStatusStore, (status) => status.conflict);
  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={conflict}
        aria-label={`Pay ${label}`}
        onClick={(event) => run(payUpkeep, { id: upkeep.id }, event.currentTarget)}
        className={`${button} font-semibold text-accent`}
      >
        Pay
      </button>
      <button
        type="button"
        disabled={conflict}
        aria-label={`Skip ${label}`}
        onClick={(event) => run(skipUpkeep, { id: upkeep.id }, event.currentTarget)}
        className={`${button} text-text-muted`}
      >
        Skip
      </button>
    </div>
  );
}

/** Costs whose due date the game clock has passed, for Home and To do. */
export function UpkeepDueList({ linkToInventory = false }: { linkToInventory?: boolean }) {
  const { state } = useCharacter();
  const due = dueUpkeep(state.live);
  if (due.length === 0) return null;
  return (
    <section
      aria-label="Costs due"
      className="flex min-w-0 flex-col gap-2 rounded-card border border-accent bg-surface p-3"
    >
      <h2 className="text-sm font-semibold">Costs due</h2>
      <ul className="flex flex-col gap-2">
        {due.map(({ upkeep, count }) => (
          <li key={upkeep.id} className="flex flex-wrap items-center gap-2">
            <p className="min-w-0 flex-1 basis-48 text-sm wrap-anywhere">
              {upkeep.name}
              <span className="block text-xs text-text-muted">
                {dueText(count, upkeep)} · since {formatClock(upkeep.dueAt)}
              </span>
            </p>
            <PayOrSkip upkeep={upkeep} label={upkeep.name} />
          </li>
        ))}
      </ul>
      <p className="text-xs text-text-muted">
        Pay takes the coins from your purse. Skip moves the date without paying; what happens then
        is the DM&apos;s call.
        {linkToInventory && ' Change costs on Inventory.'}
      </p>
    </section>
  );
}

type Draft = { name: string; amount: string; unit: CurrencyUnit; period: UpkeepPeriod };
const emptyDraft: Draft = { name: '', amount: '', unit: 'gp', period: 'month' };

function UpkeepForm({
  initial,
  submitLabel,
  withFirstDue,
  onSubmit,
  onCancel,
}: {
  initial: Draft;
  submitLabel: string;
  withFirstDue: boolean;
  onSubmit: (draft: Draft, dueLater: boolean) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState(initial);
  const [dueLater, setDueLater] = useState(false);
  const amount = parseWholeCount(draft.amount);
  const valid = draft.name.trim().length > 0 && amount !== undefined && amount > 0;
  const small = inputClass.replace('w-full', '');
  return (
    <form
      className="flex flex-col gap-3 rounded-card border border-border p-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) onSubmit(draft, dueLater);
      }}
    >
      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor={`${id}-name`}>Name</label>
        <input
          id={`${id}-name`}
          value={draft.name}
          maxLength={60}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          className={inputClass}
        />
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1 text-sm">
          <label htmlFor={`${id}-amount`}>Cost</label>
          <input
            id={`${id}-amount`}
            inputMode="numeric"
            value={draft.amount}
            onChange={(event) => setDraft({ ...draft, amount: event.target.value })}
            className={`${small} w-24`}
          />
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <label htmlFor={`${id}-unit`}>Coin</label>
          <select
            id={`${id}-unit`}
            value={draft.unit}
            onChange={(event) => setDraft({ ...draft, unit: event.target.value as CurrencyUnit })}
            className={small}
          >
            {CURRENCY_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <label htmlFor={`${id}-period`}>Every</label>
          <select
            id={`${id}-period`}
            value={draft.period}
            onChange={(event) => setDraft({ ...draft, period: event.target.value as UpkeepPeriod })}
            className={small}
          >
            {PERIODS.map((period) => (
              <option key={period} value={period}>
                {period === 'month' ? 'month (30 days)' : period}
              </option>
            ))}
          </select>
        </div>
      </div>
      {withFirstDue && (
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={dueLater}
            onChange={(event) => setDueLater(event.target.checked)}
          />
          Already paid for this {draft.period}
        </label>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={!valid} className={`${button} font-semibold text-accent`}>
          {submitLabel}
        </button>
        <button type="button" onClick={onCancel} className={button}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** Recurring costs on Inventory: the list, the feature offers, and add, change and remove. */
export function InventoryUpkeep() {
  const { characterId, state, sheet } = useCharacter();
  const { run } = useCommand();
  const conflict = useStore(storageStatusStore, (status) => status.conflict);
  const { dismissed, dismiss } = useDismissed(characterId);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const list = state.live.upkeep ?? [];
  const today = dayNumber(state.live.clock.seconds);
  const offers = upkeepOffers(
    sheet.features.map(({ def }) => def.id),
    state.live,
  ).filter((offer) => !dismissed.includes(offerKey(offer.featureId)));

  return (
    <section
      id={UPKEEP_ID}
      tabIndex={-1}
      aria-label="Recurring costs"
      className="flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Recurring costs</h2>
        {!adding && (
          <button
            ref={addButton}
            type="button"
            disabled={conflict}
            onClick={() => setAdding(true)}
            className={`${button} text-accent`}
          >
            Add cost
          </button>
        )}
      </div>
      {offers.map(({ featureId, upkeep }) => (
        <div
          key={featureId}
          className="flex flex-wrap items-center gap-2 rounded-card border border-accent p-3"
        >
          <p className="min-w-0 flex-1 basis-48 text-sm">
            Your Guild Membership asks for dues.
            <span className="block text-xs text-text-muted">{upkeepLabel(upkeep)}</span>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={conflict}
              onClick={(event) => run(addUpkeep, { ...upkeep, featureId }, event.currentTarget)}
              className={`${button} font-semibold text-accent`}
            >
              Add {upkeep.name.toLowerCase()}
            </button>
            <button
              type="button"
              onClick={() => dismiss(offerKey(featureId))}
              className={`${button} text-text-muted`}
            >
              Not needed
            </button>
          </div>
        </div>
      ))}
      {adding && (
        <UpkeepForm
          initial={emptyDraft}
          submitLabel="Add cost"
          withFirstDue
          onCancel={() => setAdding(false)}
          onSubmit={(draft, dueLater) =>
            run(
              addUpkeep,
              {
                name: draft.name.trim(),
                amount: parseWholeCount(draft.amount)!,
                unit: draft.unit,
                period: draft.period,
                dueAt: dueLater
                  ? state.live.clock.seconds + UPKEEP_PERIOD_SECONDS[draft.period]
                  : state.live.clock.seconds,
              },
              undefined,
              () => setAdding(false),
            )
          }
        />
      )}
      {list.length === 0 && !adding ? (
        <p className="text-sm text-text-muted">
          Dues, rent or wages paid on the game clock. You get a reminder when one is due.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {list.map((upkeep) =>
            editing === upkeep.id ? (
              <li key={upkeep.id}>
                <UpkeepForm
                  initial={{
                    name: upkeep.name,
                    amount: String(upkeep.amount),
                    unit: upkeep.unit,
                    period: upkeep.period,
                  }}
                  submitLabel="Save"
                  withFirstDue={false}
                  onCancel={() => setEditing(null)}
                  onSubmit={(draft) =>
                    run(
                      editUpkeep,
                      {
                        id: upkeep.id,
                        name: draft.name.trim(),
                        amount: parseWholeCount(draft.amount)!,
                        unit: draft.unit,
                        period: draft.period,
                      },
                      undefined,
                      () => setEditing(null),
                    )
                  }
                />
              </li>
            ) : (
              <li
                key={upkeep.id}
                className="flex flex-wrap items-center gap-2 border-t border-border pt-2"
              >
                <p className="min-w-0 flex-1 basis-48 text-sm wrap-anywhere">
                  {upkeep.name}
                  <span className="block text-xs text-text-muted">
                    {upkeep.amount} {upkeep.unit} {UPKEEP_PERIOD_LABEL[upkeep.period]} ·{' '}
                    {dayNumber(upkeep.dueAt) <= today
                      ? 'due now'
                      : `next due ${formatClock(upkeep.dueAt)}`}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {dayNumber(upkeep.dueAt) <= today && (
                    <PayOrSkip upkeep={upkeep} label={upkeep.name} />
                  )}
                  <button
                    type="button"
                    disabled={conflict}
                    aria-label={`Change ${upkeep.name}`}
                    onClick={() => setEditing(upkeep.id)}
                    className={button}
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    disabled={conflict}
                    aria-label={`Remove ${upkeep.name}`}
                    onClick={(event) => run(removeUpkeep, { id: upkeep.id }, event.currentTarget)}
                    className={`${button} text-text-muted`}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  );
}
