import { useEffect, useId, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { registry } from '../../data/registry';
import { advancementDetails } from '../../engine/calc/advancement';
import { INFUSION_PREFIX, infusionOptionIds, infusionsKnownAt } from '../../engine/calc/infusions';
import { computeSheet } from '../../engine/calc/sheet';
import { levelUp, type LevelUpPayload } from '../../engine/commands/level';
import { characterStore } from '../../state/character-store';
import { useCommand } from '../commands/command-context';
import { Field, inputClass } from '../components/fields';
import { SectionLabel } from '../components/SectionLabel';
import { OverrideMarker } from '../components/StatChip';
import { InfusionPicker, InfusionReplacement } from '../features/InfusionPicker';
import { useCharacter } from '../hooks/useCharacter';
import { levelChoiceNeeds } from '../../engine/calc/level-choices';
import { Caution } from '../components/Caution';
import { AsiPick, NewClassPicks, SpellPicks, SubclassPick } from './LevelUpChoices';
import {
  emptyPicks,
  featOptions,
  levelSpellInfo,
  levelUpChanges,
  newClassOptions,
  picksToPayload,
  previewLevelUp,
  subclassOptions,
  type LevelPicks,
} from './level-up-model';

const button = 'min-h-11 rounded-btn border border-border px-3 text-sm disabled:opacity-40';
const emptySwap = { remove: '', add: '' };

/**
 * Only this character's recorded classes advance; the shared frame keeps its one Undo.
 * `compact` is the Home button: nothing until a level is available, then the same form in place.
 */
export function LevelUpControl({ compact = false }: { compact?: boolean }) {
  const { state, sheet } = useCharacter();
  const details = advancementDetails(state, sheet, registry);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLElement>(null);
  const formId = useId();
  const eligible =
    details.canAdvance && (state.campaign.leveling === 'milestone' || details.xp?.ready === true);
  const focusTarget = () =>
    opener.current?.isConnected && !opener.current.disabled ? opener.current : container.current;
  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => focusTarget()?.focus());
  };
  const levelUpButton = (
    <button
      ref={opener}
      type="button"
      aria-expanded={open}
      aria-controls={formId}
      disabled={!eligible || open}
      onClick={() => setOpen(true)}
      className={`${button} text-accent`}
    >
      Level up
    </button>
  );
  const form = open && <LevelUpForm id={formId} onClose={close} returnFocusTo={focusTarget} />;
  if (compact)
    return eligible || open ? (
      <section
        ref={container}
        tabIndex={-1}
        aria-label="Advancement"
        className={
          open
            ? 'flex min-w-0 basis-full flex-col gap-3 rounded-card border border-border bg-surface p-3'
            : undefined
        }
      >
        <div>{levelUpButton}</div>
        {form}
      </section>
    ) : null;
  return (
    <section
      ref={container}
      tabIndex={-1}
      id="advancement"
      aria-label="Advancement"
      className="flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-3"
    >
      <SectionLabel>Advancement</SectionLabel>
      <p className="text-sm text-text">Recorded character level {details.recordedLevel}</p>
      {details.atMaximum ? (
        <p className="text-sm text-text-muted">Maximum recorded character level.</p>
      ) : state.campaign.leveling === 'milestone' ? (
        <p className="text-sm text-text-muted">Advance when your DM approves the next level.</p>
      ) : details.xp?.ready ? (
        <p role="status" className="text-sm text-accent">
          Ready to advance to recorded level {details.nextLevel}.
        </p>
      ) : (
        <p className="text-sm text-text-muted">
          {details.xp?.current === undefined
            ? 'Record XP in Edit mode to check advancement.'
            : `${details.xp.remaining ?? 'More'} XP needed before the next level.`}
        </p>
      )}
      {details.classes.some((entry) => entry.ambiguous) && (
        <p className="text-sm text-warn">
          Duplicate class entries cannot be advanced. Choose an unambiguous recorded class.
        </p>
      )}
      <div>{levelUpButton}</div>
      {form}
    </section>
  );
}

function LevelUpForm({
  id,
  onClose,
  returnFocusTo,
}: {
  id: string;
  onClose: () => void;
  returnFocusTo: () => HTMLElement | null;
}) {
  const { state } = useCharacter();
  const { run, warningOpen } = useCommand();
  const automation = useStore(characterStore, (store) => store.automation);
  const [reviewed, setReviewed] = useState(() => ({ state: structuredClone(state), automation }));
  const reviewedSheet = computeSheet(reviewed.state, registry);
  const details = advancementDetails(reviewed.state, reviewedSheet, registry);
  const [classId, setClassId] = useState(
    () => details.classes.find((entry) => !entry.ambiguous)?.classId ?? '',
  );
  const [mode, setMode] = useState<'rolled' | 'average'>(reviewed.state.campaign.hpMethod);
  const [roll, setRoll] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const attempted = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const previewContainer = useRef<HTMLElement>(null);
  const prefix = useId();
  const stale =
    JSON.stringify(state) !== JSON.stringify(reviewed.state) || automation !== reviewed.automation;
  const [picks, setPicks] = useState<LevelPicks>(emptyPicks);
  const [infusionPicks, setInfusionPicks] = useState<string[]>([]);
  const [infusionSwap, setInfusionSwap] = useState(emptySwap);
  const setPick = (patch: Partial<LevelPicks>) => setPicks((now) => ({ ...now, ...patch }));
  const newClasses = newClassOptions(reviewed.state, registry);
  const newClass = newClasses.find((entry) => entry.classId === classId);
  const existing = details.classes.find((entry) => entry.classId === classId);
  const chosen = existing ?? (newClass ? { ...newClass, level: 0, ambiguous: false } : undefined);
  const pickClass = (id: string) => {
    setClassId(id);
    setPicks(emptyPicks);
    setInfusionPicks([]);
    setInfusionSwap(emptySwap);
  };
  const artificerLevel = classId === 'class.artificer' && chosen ? chosen.level + 1 : 0;
  const knownInfusions = reviewed.state.build.featureIds.filter((id) =>
    id.startsWith(INFUSION_PREFIX),
  );
  const infusionOptions =
    artificerLevel >= 2 ? infusionOptionIds(registry, reviewed.state.campaign, artificerLevel) : [];
  const newInfusions = infusionOptions.filter((id) => !knownInfusions.includes(id));
  const infusionRoom = Math.max(0, infusionsKnownAt(artificerLevel) - knownInfusions.length);
  const infusionCount = Math.min(
    infusionRoom,
    newInfusions.filter((id) => id !== infusionSwap.add).length,
  );
  const canSwapInfusion =
    artificerLevel > 2 && knownInfusions.length > 0 && newInfusions.length > 0;
  const swapComplete = !infusionSwap.remove || Boolean(infusionSwap.add);
  const faces = chosen ? Number(chosen.hitDie.slice(1)) : 0;
  const rollNumber = roll.trim() === '' ? NaN : Number(roll);
  const validRoll =
    mode === 'average' || (Number.isInteger(rollNumber) && rollNumber >= 1 && rollNumber <= faces);
  const needs = chosen
    ? levelChoiceNeeds(registry, classId, reviewed.state.build)
    : { subclass: false, asi: false };
  const basePayload: LevelUpPayload = {
    classId,
    ...(mode === 'rolled' ? { roll: rollNumber } : {}),
    expected: reviewed.state,
    ...picksToPayload(picks, needs, newClass !== undefined, false),
  };
  // Spell choices depend on the character after this level, before any spell picks.
  const base = chosen
    ? previewLevelUp(reviewed.state, registry, basePayload, reviewed.automation)
    : undefined;
  const spellInfo =
    base?.result === 'ok'
      ? levelSpellInfo(base.next, registry, classId, newClass !== undefined)
      : undefined;
  // A subclass or ability pick can change which spells still fit the prepared list.
  const availablePicks =
    spellInfo?.gains.mode === 'prepared'
      ? {
          ...picks,
          spells: picks.spells
            .filter((spell) => spellInfo.spells.includes(spell))
            .slice(0, spellInfo.gains.spells),
        }
      : picks;
  const readyPicks = picksToPayload(availablePicks, needs, newClass !== undefined);
  const payload: LevelUpPayload = {
    ...basePayload,
    ...readyPicks,
    ...(infusionPicks.length > 0 && {
      choices: { ...readyPicks.choices, features: infusionPicks },
    }),
    ...(canSwapInfusion && infusionSwap.remove && infusionSwap.add && { infusionSwap }),
  };
  const subclasses = needs.subclass ? subclassOptions(reviewed.state, registry, classId) : [];
  const feats = needs.asi ? featOptions(reviewed.state, registry) : [];
  const preview = previewLevelUp(reviewed.state, registry, payload, reviewed.automation);
  const changes =
    preview.result === 'ok' ? levelUpChanges(reviewed.state, preview.next, registry, classId) : [];
  const qualified =
    details.canAdvance &&
    (reviewed.state.campaign.leveling === 'milestone' || details.xp?.ready === true);
  const canApply =
    !stale &&
    qualified &&
    chosen !== undefined &&
    !chosen.ambiguous &&
    validRoll &&
    swapComplete &&
    preview.result === 'ok';
  useEffect(() => {
    if (!warningOpen) attempted.current = false;
  }, [warningOpen]);
  useEffect(() => {
    const target =
      form.current?.querySelector<HTMLElement>('select') ??
      form.current?.querySelector<HTMLElement>('input[type="number"]') ??
      form.current?.querySelector<HTMLElement>('input[type="radio"]:checked') ??
      form.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center' });
  }, []);
  return (
    <form
      ref={form}
      tabIndex={-1}
      id={id}
      aria-label="Level up character"
      noValidate
      className="flex min-w-0 flex-col gap-4 border-t border-border pt-3"
      onChange={() => errors.length > 0 && setErrors([])}
      onSubmit={(event) => {
        event.preventDefault();
        if (!canApply || warningOpen || attempted.current) return;
        attempted.current = true;
        const result = run(levelUp, payload, () => form.current ?? returnFocusTo(), onClose);
        if (result.result === 'blocked') {
          attempted.current = false;
          setErrors(result.reasons);
        }
      }}
    >
      <p className="text-sm text-text-muted">
        Record one class level and its HP, then make this level's choices. Anything left undecided
        can be added later.
      </p>
      {details.classes.length > 1 || newClasses.length > 0 || !chosen ? (
        <Field label="Class to advance" htmlFor={`${prefix}-class`}>
          <select
            id={`${prefix}-class`}
            value={classId}
            onChange={(event) => pickClass(event.target.value)}
            className={inputClass}
          >
            {!chosen && (
              <option value={classId} disabled>
                Previously selected class is unavailable
              </option>
            )}
            {details.classes.map((entry, index) => (
              <option
                key={`${entry.classId}-${index}`}
                value={entry.classId}
                disabled={entry.ambiguous}
              >
                {entry.name} {entry.level}
                {entry.ambiguous ? ' (ambiguous entry)' : ''}
              </option>
            ))}
            {newClasses.length > 0 && (
              <optgroup label="Start a new class">
                {newClasses.map((entry) => (
                  <option key={entry.classId} value={entry.classId}>
                    {entry.name} (new)
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </Field>
      ) : (
        <p className="text-sm text-text">
          {chosen?.name ?? 'No eligible class'} {chosen?.level ?? ''}
          {chosen ? ` · Hit Die ${chosen.hitDie}` : ''}
        </p>
      )}
      <fieldset className="flex min-w-0 flex-col gap-1">
        <legend className="mb-1 text-sm font-semibold text-text">New level HP</legend>
        <label className="flex min-h-11 items-center gap-2 text-sm text-text">
          <input
            type="radio"
            name={`${prefix}-method`}
            aria-label="Roll HP"
            checked={mode === 'rolled'}
            onChange={() => setMode('rolled')}
            className="size-4 accent-(--omni-accent)"
          />
          Roll HP
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm text-text">
          <input
            type="radio"
            name={`${prefix}-method`}
            aria-label="Take average"
            checked={mode === 'average'}
            onChange={() => setMode('average')}
            className="size-4 accent-(--omni-accent)"
          />
          Take average {chosen && <span aria-hidden>({chosen.average})</span>}
        </label>
      </fieldset>
      {mode === 'rolled' ? (
        <Field
          label="Hit Die roll"
          htmlFor={`${prefix}-roll`}
          hint={
            chosen
              ? `Enter a whole number from 1 to ${faces}. CON is added automatically.`
              : undefined
          }
        >
          <input
            id={`${prefix}-roll`}
            type="number"
            inputMode="numeric"
            min={1}
            max={faces || undefined}
            step={1}
            value={roll}
            onChange={(event) => setRoll(event.target.value)}
            className={inputClass}
          />
        </Field>
      ) : (
        chosen && (
          <p className="text-sm text-text">
            Average {chosen.hitDie}: {chosen.average}. CON is added automatically.
          </p>
        )
      )}
      {newClass && (
        <NewClassPicks option={newClass} picks={picks} set={setPick} registry={registry} />
      )}
      {subclasses.length > 0 && <SubclassPick options={subclasses} picks={picks} set={setPick} />}
      {needs.asi && (
        <AsiPick feats={feats} picks={picks} set={setPick} campaign={reviewed.state.campaign} />
      )}
      {(infusionCount > 0 || canSwapInfusion) && (
        <div className="flex min-w-0 flex-col gap-3 rounded-card border border-border p-3">
          <p className="text-sm font-semibold text-text">Infusions Known</p>
          {infusionCount > 0 && (
            <InfusionPicker
              level={artificerLevel}
              count={infusionCount}
              known={knownInfusions}
              options={infusionOptions.filter((id) => id !== infusionSwap.add)}
              chosen={infusionPicks}
              onChange={setInfusionPicks}
            />
          )}
          {canSwapInfusion && (
            <InfusionReplacement
              known={knownInfusions}
              options={newInfusions.filter((id) => !infusionPicks.includes(id))}
              swap={infusionSwap}
              active={
                reviewed.state.live.infusions?.some(
                  ({ featureId }) => featureId === infusionSwap.remove,
                ) ?? false
              }
              onChange={setInfusionSwap}
            />
          )}
        </div>
      )}
      {spellInfo &&
        (spellInfo.gains.cantrips > 0 ||
          spellInfo.gains.spells > 0 ||
          spellInfo.gains.canSwap ||
          (spellInfo.gains.canSwapCantrip && spellInfo.knownCantrips.length > 0) ||
          spellInfo.granted.length > 0) && (
          <SpellPicks info={spellInfo} picks={availablePicks} set={setPick} registry={registry} />
        )}
      {stale && (
        <div
          role="alert"
          className="flex min-w-0 flex-col gap-2 rounded-btn border border-warn p-3 text-sm text-text"
        >
          <p>
            The character or campaign changed after this preview. Your class, HP choice and roll are
            kept. Review the updated character before applying.
          </p>
          <button
            type="button"
            onClick={() => {
              setReviewed({ state: structuredClone(state), automation });
              setInfusionPicks([]);
              setInfusionSwap(emptySwap);
              setErrors([]);
              requestAnimationFrame(() => {
                previewContainer.current?.focus({ preventScroll: true });
                previewContainer.current
                  ?.querySelector<HTMLElement>('[data-level-up-preview-heading]')
                  ?.scrollIntoView({ block: 'center' });
              });
            }}
            className={`${button} self-start`}
          >
            Review updated character
          </button>
        </div>
      )}
      {!qualified && (
        <p className="text-sm text-warn">
          {details.atMaximum
            ? 'Maximum recorded character level reached.'
            : 'The recorded character is not ready to advance.'}
        </p>
      )}
      {errors.length > 0 && (
        <Caution role="alert" tone="danger">
          <ul className="list-disc pl-4">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </Caution>
      )}
      <section
        ref={previewContainer}
        tabIndex={-1}
        aria-label="Level-up preview"
        className="flex min-w-0 flex-col gap-3 rounded-card border border-border bg-bg p-3"
      >
        <div data-level-up-preview-heading="">
          <SectionLabel>Level-up preview</SectionLabel>
        </div>
        {preview.warnings.length > 0 && (
          <Caution role="note">
            {preview.warnings.map((warning) => (
              <p key={warning}>{warning}</p>
            ))}
            <p>Apply will ask you to confirm this exception.</p>
          </Caution>
        )}
        {mode === 'rolled' && !validRoll ? (
          <Caution role="alert" tone="danger">
            Enter a whole Hit Die roll from 1 to {faces || 'the die maximum'}.
          </Caution>
        ) : preview.result !== 'ok' ? (
          <Caution role="alert" tone="danger">
            <ul className="list-disc pl-4">
              {preview.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </Caution>
        ) : (
          <dl className="flex min-w-0 flex-col gap-3">
            {changes.map((change) => (
              <div key={change.label} className="min-w-0 text-sm">
                <dt className="wrap-anywhere text-text-muted">{change.label}</dt>
                <dd className="wrap-anywhere text-text">
                  {change.before}
                  <OverrideMarker
                    override={change.beforeNote ? { note: change.beforeNote } : undefined}
                  />{' '}
                  <span aria-label="becomes">→</span> {change.after}
                  <OverrideMarker
                    override={change.afterNote ? { note: change.afterNote } : undefined}
                  />
                </dd>
                {(change.afterNote ?? change.beforeNote) && (
                  <p className="wrap-anywhere text-xs text-text-muted">
                    Override: {change.afterNote ?? change.beforeNote}
                  </p>
                )}
              </div>
            ))}
          </dl>
        )}
        <p className="text-xs text-text-muted">
          Recorded spending and game time stay unchanged. A fixed maximum override can keep an
          effective value unchanged.
        </p>
        {reviewed.state.live.hp === 0 && (
          <p className="text-sm text-text-muted">
            Current HP stays at zero. Leveling does not clear death saves or death state.
          </p>
        )}
      </section>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onClose} disabled={warningOpen} className={button}>
          Cancel level up
        </button>
        <button
          type="submit"
          disabled={!canApply || warningOpen}
          className={`${button} bg-accent font-semibold text-bg`}
        >
          Apply level up
        </button>
      </div>
    </form>
  );
}
