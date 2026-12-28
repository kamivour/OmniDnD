import { useId, useState } from 'react';
import { Link } from 'react-router';
import { registry } from '../../data/registry';
import type { Skill } from '../../engine/rules2014';
import { openAsiChoices } from '../../engine/calc/asi-choices';
import { optionalRules } from '../../engine/calc/campaign-rules';
import {
  bonusFeatIds,
  featBonusSource,
  featGrants,
  ownedFeats,
} from '../../engine/calc/feat-records';
import { pendingChoices } from '../../engine/calc/pending-choices';
import { changeFeat, type ChangeFeatPayload } from '../../engine/commands/feats';
import { useCommand } from '../commands/command-context';
import { useCharacter } from '../hooks/useCharacter';
import { featOptions } from '../level/level-up-model';
import { FeatPick, FeatsOffNote, type FeatPicks } from '../level/LevelUpChoices';

const button =
  'min-h-11 rounded-btn border border-border px-3 text-sm text-text disabled:opacity-40';
const noPicks: FeatPicks = { featId: '', featAbility: '', featSkills: [] };

interface Draft {
  /** The feat being changed; absent when adding one. */
  replaces?: string;
  picks: FeatPicks;
  bonus: boolean;
}

/** Adds, changes and removes feats outside level-up. The DM reaches it through Edit as DM. */
export function FeatPanel({ onChanged }: { onChanged?: () => void }) {
  const { state, characterId } = useCharacter();
  const { run } = useCommand();
  const id = useId();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const { build, campaign } = state;
  const feats = ownedFeats(build, registry);
  const extra = bonusFeatIds(build);
  const allowed = optionalRules(campaign).feats;
  const open = openAsiChoices(build, registry).length > 0;
  const replaced = feats.find((feat) => feat.id === draft?.replaces);
  const improvementFree = open || (replaced !== undefined && !extra.includes(replaced.id));
  const waiting = pendingChoices(state, registry).length;

  const edit = (next: Draft | null) => {
    setErrors([]);
    setDraft(next);
  };
  const apply = (payload: ChangeFeatPayload) => {
    const result = run(changeFeat, payload, undefined, () => {
      edit(null);
      onChanged?.();
    });
    if (result.result === 'blocked') setErrors(result.reasons);
  };
  const startChange = (featId: string) => {
    const feat = feats.find((row) => row.id === featId)!;
    const source = featBonusSource(feat);
    edit({
      replaces: featId,
      picks: {
        featId,
        featAbility:
          build.abilityScores.bonuses.find((bonus) => bonus.source === source)?.ability ?? '',
        featSkills: featGrants(build, featId)?.skills ?? [],
      },
      bonus: extra.includes(featId),
    });
  };

  return (
    <section
      id="feats"
      aria-label="Manage feats"
      tabIndex={-1}
      className="flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-4"
    >
      <h2 className="font-display text-base">Manage feats</h2>
      <p className="text-sm text-text-muted">
        Add, change or remove a feat at any time. The sheet updates straight away and the log can
        undo it.
      </p>
      {feats.length === 0 && <p className="text-sm text-text-muted">No feats yet.</p>}
      {feats.length > 0 && (
        <ul className="flex min-w-0 flex-col gap-2">
          {feats.map((feat) => (
            <li
              key={feat.id}
              className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-border pb-2"
            >
              <span className="min-w-0 text-sm wrap-anywhere">
                {feat.name}
                <span className="block text-xs text-text-muted">
                  {extra.includes(feat.id)
                    ? 'Extra feat (race or DM)'
                    : 'Uses an ability score improvement'}
                </span>
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  aria-label={`Change ${feat.name}`}
                  disabled={!allowed}
                  onClick={() => startChange(feat.id)}
                  className={button}
                >
                  Change
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${feat.name}`}
                  onClick={() => apply({ remove: feat.id })}
                  className={button}
                >
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {!allowed && <FeatsOffNote campaign={campaign} />}
      {allowed && !draft && (
        <button
          type="button"
          onClick={() => edit({ picks: noPicks, bonus: !open })}
          className={`${button} w-fit`}
        >
          Add feat
        </button>
      )}
      {allowed && draft && (
        <form
          aria-label={replaced ? `Change ${replaced.name}` : 'Add feat'}
          className="flex min-w-0 flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const { featId, featAbility, featSkills } = draft.picks;
            apply({
              ...(replaced ? { remove: replaced.id } : {}),
              add: {
                featId,
                ...(featAbility ? { ability: featAbility } : {}),
                ...(featSkills.length > 0 ? { skills: featSkills as Skill[] } : {}),
                bonus: draft.bonus,
              },
            });
          }}
        >
          <FeatPick
            feats={featOptions(
              {
                campaign,
                build: { featureIds: build.featureIds.filter((row) => row !== replaced?.id) },
              },
              registry,
            )}
            picks={draft.picks}
            set={(patch) => edit({ ...draft, picks: { ...draft.picks, ...patch } })}
          />
          <fieldset className="flex min-w-0 flex-col">
            <legend className="text-sm font-semibold text-text">Where it comes from</legend>
            {(
              [
                [false, 'Ability score improvement'],
                [true, 'Extra feat (race or DM)'],
              ] as const
            ).map(([bonus, label]) => (
              <label key={label} className="flex min-h-11 items-center gap-2 text-sm text-text">
                <input
                  type="radio"
                  name={`${id}-from`}
                  checked={draft.bonus === bonus}
                  disabled={!bonus && !improvementFree}
                  onChange={() => edit({ ...draft, bonus })}
                  className="size-4 accent-(--omni-accent)"
                />
                {label}
                {!bonus && !improvementFree && (
                  <span className="text-xs text-text-muted">none open</span>
                )}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={!draft.picks.featId}
              className="min-h-11 rounded-btn bg-accent px-4 text-sm font-semibold text-bg disabled:opacity-40"
            >
              Save feat
            </button>
            <button type="button" onClick={() => edit(null)} className={button}>
              Cancel
            </button>
          </div>
        </form>
      )}
      {errors.length > 0 && (
        <p role="alert" className="text-sm text-text">
          {errors.join(' ')}
        </p>
      )}
      {waiting > 0 && (
        <Link
          to={`/characters/${characterId}/todo`}
          className="flex min-h-11 w-fit items-center text-sm text-accent underline"
        >
          Choices waiting in To do: {waiting}
        </Link>
      )}
    </section>
  );
}
