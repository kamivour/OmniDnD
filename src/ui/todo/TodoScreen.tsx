import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { registry } from '../../data/registry';
import { chooseFeatSpells, featSpellCandidates, resolveChoices } from '../../engine/commands';
import {
  featSpellPickLabel,
  otherClassSpells,
  wizardSpellbook,
} from '../../engine/calc/feat-spells';
import type { Ability } from '../../engine/calc/abilities';
import { artificerLevel, INFUSION_PREFIX } from '../../engine/calc/infusions';
import { hiddenTashaOptions, type PendingChoice } from '../../engine/calc/pending-choices';
import { computeSheet, type CharacterState } from '../../engine/calc/sheet';
import type { Skill } from '../../engine/rules2014';
import { SectionLabel } from '../components/SectionLabel';
import { useCommand } from '../commands/command-context';
import { InfusionPicker } from '../features/InfusionPicker';
import { AsiPick, SubclassPick } from '../level/LevelUpChoices';
import {
  emptyPicks,
  featOptions,
  picksToPayload,
  subclassOptions,
  type LevelPicks,
} from '../level/level-up-model';
import { ProficiencyPicksForm } from './ProficiencyPicksForm';
import { savedChoices } from './saved-choices';
import { useTodo } from './useTodo';
import { UpkeepDueList } from '../inventory/InventoryUpkeep';

const btn = 'min-h-11 rounded-btn border border-border bg-surface px-3 text-sm text-text';
const nameOf = (id: string) => registry.entries.get(id)?.name ?? id;

export function TodoScreen() {
  const { characterId, state, open, hidden, dismiss, restore } = useTodo();
  const [params] = useSearchParams();
  const [editing, setEditing] = useState<string | null>(() => {
    const change = params.get('change');
    return change ? `saved:${change}` : null;
  });
  const saved = savedChoices(state, registry, open);
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-4">
      <header>
        <h1 className="font-display text-xl text-text">To do</h1>
        <p className="text-xs text-text-muted">
          Choices this character still has to make. Each item clears when it is done.
        </p>
      </header>
      <UpkeepDueList linkToInventory />
      {open.length === 0 && (
        <p className="rounded-card border border-border bg-surface p-3 text-sm text-text">
          Nothing left to decide.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {open.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-3 rounded-card border border-border bg-surface p-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 text-sm text-text">
                {item.label}
                {item.optional && <span className="ml-2 text-xs text-text-muted">Optional</span>}
              </p>
              {item.area === 'spells' ? (
                <Link to={`/characters/${characterId}/spells`} className={btn}>
                  Open Spellbook
                </Link>
              ) : (
                <button
                  type="button"
                  aria-expanded={editing === item.id}
                  onClick={() => setEditing(editing === item.id ? null : item.id)}
                  className={btn}
                >
                  {editing === item.id ? 'Close' : 'Choose'}
                </button>
              )}
              {item.optional && (
                <button type="button" onClick={() => dismiss(item.id)} className={btn}>
                  Hide
                </button>
              )}
            </div>
            {editing === item.id &&
              (item.kind === 'feat-spells' && item.featureId ? (
                <FeatSpellsForm
                  featureId={item.featureId}
                  state={state}
                  onDone={() => setEditing(null)}
                />
              ) : item.kind === 'proficiencies' && item.featureId ? (
                <ProficiencyPicksForm
                  featureId={item.featureId}
                  state={state}
                  onDone={() => setEditing(null)}
                />
              ) : (
                <ChoiceForm item={item} state={state} onDone={() => setEditing(null)} />
              ))}
          </li>
        ))}
      </ul>
      {saved.length > 0 && (
        <section aria-label="Saved choices" className="flex flex-col gap-2">
          <SectionLabel>Saved choices</SectionLabel>
          <ul className="flex flex-col gap-3">
            {saved.map((row) => {
              const id = `saved:${row.id}`;
              const close = () => setEditing(null);
              return (
                <li
                  key={row.id}
                  className="flex flex-col gap-3 rounded-card border border-border bg-surface p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="min-w-0 flex-1 text-sm text-text">
                      {row.name}
                      <span className="block text-xs text-text-muted">{row.summary}</span>
                    </p>
                    <button
                      type="button"
                      aria-expanded={editing === id}
                      onClick={() => setEditing(editing === id ? null : id)}
                      className={btn}
                    >
                      {editing === id ? 'Close' : 'Change'}
                    </button>
                  </div>
                  {editing === id &&
                    (row.kind === 'feat-spells' ? (
                      <FeatSpellsForm featureId={row.featureId} state={state} onDone={close} />
                    ) : (
                      <ProficiencyPicksForm
                        featureId={row.featureId}
                        state={state}
                        onDone={close}
                      />
                    ))}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {hidden.length > 0 && (
        <section aria-label="Hidden items" className="flex flex-col gap-2">
          <SectionLabel>Hidden</SectionLabel>
          {hidden.map((item) => (
            <div key={item.id} className="flex items-center gap-2 text-sm text-text-muted">
              <span className="min-w-0 flex-1">{item.label}</span>
              <button type="button" onClick={() => restore(item.id)} className={btn}>
                Show again
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

function ChoiceForm({
  item,
  state,
  onDone,
}: {
  item: PendingChoice;
  state: CharacterState;
  onDone: () => void;
}) {
  const { run } = useCommand();
  const [picks, setPicks] = useState<LevelPicks>(emptyPicks);
  const [chosen, setChosen] = useState<string[]>([]);
  const set = (patch: Partial<LevelPicks>) => setPicks({ ...picks, ...patch });
  const toggle = (id: string) =>
    setChosen(
      chosen.includes(id)
        ? chosen.filter((row) => row !== id)
        : chosen.length < item.count
          ? [...chosen, id]
          : chosen,
    );

  const subclasses = subclassOptions(state, registry, item.classId);
  const feats = featOptions(state, registry);
  const sheet = computeSheet(state, registry);
  const owned = new Set(state.build.featureIds);
  const infusions = item.prefix === INFUSION_PREFIX;
  const options =
    item.kind === 'option' && !infusions
      ? (item.optionIds ?? [])
          .filter((id) => !owned.has(id))
          .map((id) => ({ id, name: registry.get('feature', id).name }))
          .sort((a, b) => a.name.localeCompare(b.name))
      : item.kind === 'expertise'
        ? [...sheet.proficiencies.skills, ...sheet.proficiencies.tools]
            .filter((id) => !sheet.proficiencies.expertise.includes(id as Skill))
            .map((id) => ({ id, name: nameOf(id).replace(/-/g, ' ') }))
        : [];

  const choices =
    item.kind === 'subclass'
      ? picksToPayload(picks, { subclass: true, asi: false }, false, false).choices
      : item.kind === 'asi'
        ? picksToPayload(picks, { subclass: false, asi: true }, false, false).choices
        : chosen.length === 0
          ? undefined
          : item.kind === 'option'
            ? { features: chosen }
            : { expertise: chosen as Skill[] };

  return (
    <div className="flex flex-col gap-3">
      {item.kind === 'subclass' && <SubclassPick options={subclasses} picks={picks} set={set} />}
      {item.kind === 'asi' && (
        <AsiPick feats={feats} picks={picks} set={set} campaign={state.campaign} />
      )}
      {infusions && (
        <InfusionPicker
          level={artificerLevel(state.build)}
          count={item.count}
          known={state.build.featureIds.filter((id) => id.startsWith(INFUSION_PREFIX))}
          options={item.optionIds ?? []}
          chosen={chosen}
          onChange={setChosen}
        />
      )}
      {!infusions && options.length > 0 && (
        <fieldset className="flex flex-col">
          <legend className="mb-1 text-sm text-text">
            Pick {item.count} ({chosen.length} chosen)
          </legend>
          <div className="grid max-h-72 gap-1 overflow-y-auto sm:grid-cols-2">
            {options.map(({ id, name }) => (
              <label
                key={id}
                className="flex min-h-11 items-center gap-2 text-sm capitalize text-text"
              >
                <input
                  type="checkbox"
                  checked={chosen.includes(id)}
                  disabled={!chosen.includes(id) && chosen.length >= item.count}
                  onChange={() => toggle(id)}
                  className="size-4 shrink-0 accent-(--omni-accent)"
                />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {item.kind === 'option' && item.prefix && !infusions && (
        <TashaOptionsNote prefix={item.prefix} state={state} />
      )}
      <div>
        <button
          type="button"
          disabled={!choices}
          onClick={() => {
            if (choices) run(resolveChoices, { classId: item.classId, choices }, undefined, onDone);
          }}
          className="min-h-11 rounded-btn bg-accent px-4 font-semibold text-bg disabled:opacity-40"
        >
          Save choice
        </button>
      </div>
    </div>
  );
}

/** Says which Tasha options the campaign hides from this pick list, and where to turn them on. */
function TashaOptionsNote({ prefix, state }: { prefix: string; state: CharacterState }) {
  const hidden = hiddenTashaOptions(prefix, registry, state.campaign);
  if (!hidden) return null;
  const names = hidden.ids.map((id) =>
    registry.get('feature', id).name.replace(/^Fighting Style: /, ''),
  );
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  const steps = [
    hidden.needsBook &&
      "add Tasha's Cauldron of Everything (Classes, subclasses and origins) to its books",
    hidden.needsRule && "turn on Tasha's optional class features",
  ].filter(Boolean);
  return (
    <p className="text-sm text-text-muted">
      Tasha&apos;s also offers {list}. This campaign hides them. To use them,{' '}
      <Link
        to={`/campaigns/${encodeURIComponent(state.campaign.id)}/settings`}
        className="text-accent underline"
      >
        open Campaign settings
      </Link>{' '}
      and {steps.join(' and ')}.
    </p>
  );
}

const ABILITY_NAMES: Record<Ability, string> = {
  STR: 'Strength',
  DEX: 'Dexterity',
  CON: 'Constitution',
  INT: 'Intelligence',
  WIS: 'Wisdom',
  CHA: 'Charisma',
};

/** Spells, class and casting ability for a feat or racial trait such as Magic Initiate. */
function FeatSpellsForm({
  featureId,
  state,
  onDone,
}: {
  featureId: string;
  state: CharacterState;
  onDone: () => void;
}) {
  const { run } = useCommand();
  const def = registry.get('feature', featureId);
  const grant = def.spells;
  const stored = state.build.featSpells?.[featureId];
  const [classId, setClassId] = useState(stored?.classId ?? grant?.classOptions?.[0]);
  const raisedOptions = def.grants?.ability ?? [];
  const raised = state.build.abilityScores.bonuses.find(
    (bonus) => bonus.source === `Feat: ${def.name}`,
  )?.ability;
  const askAbility = grant?.ability === 'raised' && !raised && raisedOptions.length > 0;
  const [ability, setAbility] = useState<Ability | undefined>(stored?.ability ?? raisedOptions[0]);
  const [chosen, setChosen] = useState<string[]>(stored?.spellIds ?? []);
  const [spellSearch, setSpellSearch] = useState('');
  if (!grant) return null;

  const other = otherClassSpells(registry, state.build, def);
  const book = grant.spellbook ? wizardSpellbook(state.build).known : undefined;
  const picks = (grant.picks ?? []).map((pick) => {
    const options = featSpellCandidates(
      registry,
      state.campaign,
      pick,
      classId,
      state.build.classes.find((row) => row.classId === pick.spellList)?.subclassId,
    ).filter(({ id }) => !other.has(id) && (!book || book.has(id)));
    if (pick.maxLevel !== undefined) {
      for (const id of stored?.spellIds ?? []) {
        const spell = registry.entries.get(id);
        if (spell?.kind === 'spell' && !options.some((option) => option.id === id))
          options.push(spell);
      }
    }
    return { pick, options };
  });
  const inPick = (options: { id: string }[]) =>
    chosen.filter((id) => options.some((option) => option.id === id));
  const complete = picks.every(({ pick, options }) => inPick(options).length === pick.count);
  const searchable = picks.some(({ options }) => options.length > 20);

  return (
    <div className="flex flex-col gap-3">
      {grant.classOptions && (
        <label className="flex flex-col gap-1 text-sm text-text">
          Spell list
          <select
            value={classId}
            onChange={(event) => {
              setClassId(event.target.value);
              setChosen([]);
            }}
            className="min-h-11 rounded-btn border border-border bg-surface px-2 text-sm text-text"
          >
            {grant.classOptions.map((id) => (
              <option key={id} value={id}>
                {nameOf(id)}
              </option>
            ))}
          </select>
        </label>
      )}
      {askAbility && (
        <label className="flex flex-col gap-1 text-sm text-text">
          Spellcasting ability
          <select
            value={ability}
            onChange={(event) => setAbility(event.target.value as Ability)}
            className="min-h-11 rounded-btn border border-border bg-surface px-2 text-sm text-text"
          >
            {raisedOptions.map((id) => (
              <option key={id} value={id}>
                {ABILITY_NAMES[id]}
              </option>
            ))}
          </select>
        </label>
      )}
      {searchable && (
        <label className="flex flex-col gap-1 text-sm text-text">
          Search spells
          <input
            type="search"
            value={spellSearch}
            onChange={(event) => setSpellSearch(event.target.value)}
            className="min-h-11 rounded-btn border border-border bg-surface px-2 text-text"
          />
        </label>
      )}
      {picks.map(({ pick, options }) => {
        const taken = inPick(options);
        const query = spellSearch.trim().toLowerCase();
        const visible = options.filter(
          ({ id, name }) => chosen.includes(id) || name.toLowerCase().includes(query),
        );
        return (
          <fieldset key={pick.level} className="flex flex-col">
            <legend className="mb-1 text-sm text-text">
              Pick {pick.count} {featSpellPickLabel(pick)} ({taken.length} chosen)
            </legend>
            <div className="grid max-h-72 gap-1 overflow-y-auto sm:grid-cols-2">
              {visible.length === 0 && (
                <p className="text-sm text-text-muted">No matching spells.</p>
              )}
              {visible.map((option) => {
                const checked = chosen.includes(option.id);
                return (
                  <label
                    key={option.id}
                    className="flex min-h-11 items-center gap-2 text-sm text-text"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!checked && taken.length >= pick.count}
                      onChange={() =>
                        setChosen(
                          checked
                            ? chosen.filter((id) => id !== option.id)
                            : [...chosen, option.id],
                        )
                      }
                      className="size-4 accent-(--omni-accent)"
                    />
                    {option.name}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      <div>
        <button
          type="button"
          disabled={!complete}
          onClick={() =>
            run(
              chooseFeatSpells,
              {
                featureId,
                ...(grant.classOptions && classId ? { classId } : {}),
                ...(askAbility && ability ? { ability } : {}),
                spellIds: chosen,
              },
              undefined,
              onDone,
            )
          }
          className="min-h-11 rounded-btn bg-accent px-4 font-semibold text-bg disabled:opacity-40"
        >
          {grant.spellbook === 'prepared' &&
          stored?.spellIds.some((id) => book?.has(id) && !chosen.includes(id))
            ? 'Study 8 hours and save'
            : 'Save choice'}
        </button>
      </div>
    </div>
  );
}
