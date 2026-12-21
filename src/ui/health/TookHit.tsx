import { useId, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { registryFor } from '../../data/registry';
import { applyDamage, healthDetails, type ApplyDamagePayload } from '../../engine/commands';
import { DAMAGE_TYPES, type DamageType } from '../../engine/rules2014';
import { useCommand } from '../commands/command-context';
import { Field, inputClass } from '../components/fields';
import { Sheet } from '../components/Sheet';
import { cx } from '../cx';
import { useCharacter } from '../hooks/useCharacter';
import { HIT_FOLLOW_UPS_ID } from './HitFollowUpBanner';
import {
  defenseText,
  hitPreview,
  lineText,
  outcomeText,
  rowParts,
  spellNamed,
  spellNames,
  type HitRow,
} from './took-hit-model';

const MAX_ROWS = DAMAGE_TYPES.length + 1;

/** Opens "Took a hit" from Home and Combat. */
export function TookHitButton({ className, id }: { className?: string; id?: string }) {
  const { state, sheet } = useCharacter();
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const logged = useRef(false);
  const health = healthDetails({ live: state.live, sheet });
  return (
    <>
      <button
        ref={opener}
        id={id}
        type="button"
        disabled={!health.canTakeDamage}
        onClick={() => {
          logged.current = false;
          setOpen(true);
        }}
        className={cx(
          'hover-lift min-h-11 rounded-btn border border-danger bg-surface px-3 font-semibold text-danger disabled:cursor-not-allowed disabled:opacity-40',
          className,
        )}
      >
        Took a hit
      </button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Took a hit"
        description="Enter the damage the table gave you. The app applies your recorded defenses."
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          // After logging, focus moves to what still needs an answer.
          const next = logged.current
            ? (document.getElementById(HIT_FOLLOW_UPS_ID) ??
              document.querySelector<HTMLElement>('[aria-label="Concentration saves"]'))
            : null;
          (next ?? opener.current)?.focus();
        }}
      >
        {open && (
          <TookHitForm
            onLogged={() => {
              logged.current = true;
              setOpen(false);
            }}
          />
        )}
      </Sheet>
    </>
  );
}

export function TookHitForm({ onLogged }: { onLogged: () => void }) {
  const { state, sheet } = useCharacter();
  const { run } = useCommand();
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  const nextKey = useRef(1);
  const [rows, setRows] = useState<HitRow[]>([{ key: 0, amount: '', type: '' }]);
  const [critical, setCritical] = useState(false);
  const [fight, setFight] = useState(true);
  const [source, setSource] = useState('');
  const [ignore, setIgnore] = useState<DamageType[]>([]);
  const [error, setError] = useState<string | null>(null);
  const parts = rowParts(rows);
  const registry = registryFor(state.build);
  const preview = hitPreview(state, sheet, registry, parts, ignore, critical);
  const { hit, outcome } = preview;
  const health = healthDetails({ live: state.live, sheet });
  const update = (key: number, change: Partial<HitRow>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)));

  const log = () => {
    setError(null);
    const text = source.trim();
    const spell = spellNamed(registry, text);
    const payload: ApplyDamagePayload = {
      parts,
      ...(critical ? { critical } : {}),
      ...(spell ? { source: { id: spell } } : text ? { source: { text } } : {}),
      ...(ignore.length > 0 ? { ignoreDefenses: ignore } : {}),
      ...(fight && !state.live.combat ? { startCombat: true } : {}),
    };
    const result = run(applyDamage, payload, container.current ?? undefined, onLogged);
    if (result.result === 'blocked') setError(result.reasons.join(' · '));
  };

  return (
    <div ref={container} tabIndex={-1} className="flex min-w-0 flex-col gap-4">
      <p className="text-sm text-text-muted">
        HP {health.hp}/{health.maxHp} · Temp {health.tempHp}
      </p>
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-text">Damage received</legend>
        {rows.map((row, index) => (
          <div key={row.key} className="flex min-w-0 items-center gap-2">
            <input
              aria-label={`Damage ${index + 1} amount`}
              inputMode="numeric"
              value={row.amount}
              placeholder="0"
              maxLength={5}
              onChange={(event) => update(row.key, { amount: event.target.value })}
              className={cx(inputClass.replace('w-full', ''), 'w-20 shrink-0')}
            />
            <select
              aria-label={`Damage ${index + 1} type`}
              value={row.type}
              onChange={(event) => update(row.key, { type: event.target.value as DamageType | '' })}
              className={cx(inputClass, 'min-w-0 flex-1 capitalize')}
            >
              <option value="">Untyped</option>
              {DAMAGE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {rows.length > 1 && (
              <button
                type="button"
                aria-label={`Remove damage ${index + 1}`}
                onClick={() => setRows((current) => current.filter(({ key }) => key !== row.key))}
                className="grid min-h-11 min-w-11 place-items-center rounded-btn border border-border text-text-muted"
              >
                <X size={16} aria-hidden />
              </button>
            )}
          </div>
        ))}
        {rows.length < MAX_ROWS && (
          <button
            type="button"
            onClick={() =>
              setRows((current) => [...current, { key: nextKey.current++, amount: '', type: '' }])
            }
            className="flex min-h-11 items-center gap-1 self-start rounded-btn px-1 text-sm text-accent"
          >
            <Plus size={16} aria-hidden />
            Add damage type
          </button>
        )}
      </fieldset>
      <label className="flex min-h-11 items-center gap-2 text-sm text-text">
        <input
          type="checkbox"
          checked={critical}
          onChange={(event) => setCritical(event.target.checked)}
          className="size-4 accent-(--omni-accent)"
        />
        Critical hit
      </label>
      {!state.live.combat && (
        <label className="flex min-h-11 items-center gap-2 text-sm text-text">
          <input
            type="checkbox"
            checked={fight}
            onChange={(event) => setFight(event.target.checked)}
            className="size-4 accent-(--omni-accent)"
          />
          This starts a fight (start combat)
        </label>
      )}
      <Field
        label="Source or note"
        htmlFor={`${id}-source`}
        hint="Optional. Pick a spell to log it by name, or type a creature or note."
      >
        <input
          id={`${id}-source`}
          value={source}
          maxLength={120}
          list={`${id}-spells`}
          onChange={(event) => setSource(event.target.value)}
          className={inputClass}
        />
        <datalist id={`${id}-spells`}>
          {spellNames(registry).map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </Field>
      <section aria-label="Before logging" className="flex min-w-0 flex-col gap-2">
        <h3 className="text-sm font-semibold text-text">Before logging</h3>
        {parts.length === 0 ? (
          <p className="text-sm text-text-muted">Enter an amount to see the result.</p>
        ) : (
          <>
            <ul className="flex min-w-0 flex-col gap-2 text-sm text-text">
              {hit.lines.map((line) => {
                const defenses = defenseText(line);
                return (
                  <li key={line.type ?? 'untyped'} className="min-w-0">
                    <span>{lineText(line)}</span>
                    {defenses && line.type && (
                      <label className="flex min-h-11 items-center gap-2 text-xs text-text-muted">
                        <input
                          type="checkbox"
                          checked={!ignore.includes(line.type)}
                          onChange={(event) => {
                            const type = line.type!;
                            setIgnore((current) =>
                              event.target.checked
                                ? current.filter((entry) => entry !== type)
                                : [...current, type],
                            );
                          }}
                          className="size-4 shrink-0 accent-(--omni-accent)"
                        />
                        <span className="min-w-0 wrap-anywhere">Applies: {defenses}</span>
                      </label>
                    )}
                  </li>
                );
              })}
            </ul>
            <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
              <dt className="text-text-muted">Damage after defenses</dt>
              <dd className="text-right text-text">{hit.total}</dd>
              {outcome.absorbed > 0 && (
                <>
                  <dt className="text-text-muted">Absorbed by temporary HP</dt>
                  <dd className="text-right text-temp">{outcome.absorbed}</dd>
                </>
              )}
              <dt className="text-text-muted">HP</dt>
              <dd className="text-right text-text">
                {outcome.hpBefore} → {outcome.hp}
              </dd>
            </dl>
            {outcomeText(outcome) && <p className="text-sm text-warn">{outcomeText(outcome)}</p>}
            {preview.concentration && (
              <p className="text-sm text-text">
                Concentration save DC {preview.concentration.dc} ({preview.concentration.spell})
              </p>
            )}
          </>
        )}
      </section>
      {error && (
        <p role="alert" className="text-sm text-warn">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={hit.raw < 1 || !health.canTakeDamage}
        onClick={log}
        className="min-h-12 rounded-btn bg-danger font-semibold text-bg disabled:opacity-40"
      >
        Log hit
      </button>
    </div>
  );
}
