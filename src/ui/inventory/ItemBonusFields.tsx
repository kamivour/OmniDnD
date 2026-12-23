import { useId, useRef } from 'react';
import { ABILITIES, type Ability } from '../../engine/calc/abilities';
import { DAMAGE_TYPES, type DamageType } from '../../engine/rules2014';
import { inputClass } from '../components/fields';
import {
  BONUS_TYPES,
  bonusDetail,
  bonusHasValue,
  newBonusRow,
  type BonusRow,
  type BonusType,
} from './item-bonus-model';

const button = 'min-h-11 rounded-btn border border-border px-3 text-sm';

/** The Bonuses part of the custom item form: pick a type, enter a number. */
export function ItemBonusFields({
  rows,
  weapon,
  attunement,
  onChange,
}: {
  rows: BonusRow[];
  weapon: boolean;
  attunement: boolean;
  onChange: (rows: BonusRow[]) => void;
}) {
  const hint = useId();
  const add = useRef<HTMLButtonElement>(null);
  const update = (index: number, change: Partial<BonusRow>) =>
    onChange(rows.map((row, at) => (at === index ? { ...row, ...change } : row)));

  return (
    <fieldset className="flex min-w-0 flex-col gap-3" aria-describedby={hint}>
      <legend className="mb-2 text-xs text-text-muted">Bonuses (optional)</legend>
      <p id={hint} className="text-xs text-text-muted">
        Added to the sheet while the item is equipped{attunement ? ' and attuned' : ''}.
        {weapon && ' Attack and damage bonuses apply to this weapon only.'} Put effects you switch
        on, or that only work sometimes, in the description.
      </p>
      {rows.map((row, index) => {
        const name = `Bonus ${index + 1}`;
        const detail = bonusDetail(row.type);
        return (
          <div
            key={index}
            role="group"
            aria-label={name}
            className="flex min-w-0 flex-wrap items-center gap-2"
          >
            <select
              aria-label={`${name} type`}
              value={row.type}
              onChange={(event) => update(index, { type: event.target.value as BonusType })}
              className={`${inputClass} min-w-0 flex-[1_1_100%]`}
            >
              {Object.entries(BONUS_TYPES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {detail === 'ability' && (
              <select
                aria-label={`${name} ability`}
                value={row.ability}
                onChange={(event) => update(index, { ability: event.target.value as Ability })}
                className={`${inputClass} min-w-0 flex-1`}
              >
                {ABILITIES.map((ability) => (
                  <option key={ability}>{ability}</option>
                ))}
              </select>
            )}
            {detail === 'damageType' && (
              <select
                aria-label={`${name} damage type`}
                value={row.damageType}
                onChange={(event) =>
                  update(index, { damageType: event.target.value as DamageType })
                }
                className={`${inputClass} min-w-0 flex-1`}
              >
                {DAMAGE_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            )}
            {bonusHasValue(row.type) && (
              <input
                aria-label={`${name} value`}
                value={row.value}
                placeholder={
                  row.type === 'scoreSet' ? '19' : row.type === 'unarmored' ? '13' : '+1'
                }
                onChange={(event) => update(index, { value: event.target.value })}
                className={`${inputClass} min-w-0 flex-1`}
              />
            )}
            <button
              type="button"
              aria-label={`Remove ${name.toLowerCase()}`}
              onClick={() => {
                onChange(rows.filter((_row, at) => at !== index));
                add.current?.focus();
              }}
              className={button}
            >
              Remove
            </button>
          </div>
        );
      })}
      {rows.some((row) => row.type === 'scoreAdd' && row.cap === 20) && (
        <p className="text-xs text-text-muted">
          An ability score bonus cannot raise a score past 20.
        </p>
      )}
      <button
        ref={add}
        type="button"
        onClick={() => onChange([...rows, newBonusRow()])}
        className={`${button} self-start`}
      >
        Add bonus
      </button>
    </fieldset>
  );
}
