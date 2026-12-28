import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { registry } from '../../data/registry';
import { endConcentration, removeEffect } from '../../engine/commands';
import type { ActiveEffect } from '../../engine/schema';
import { cx } from '../cx';
import { useCommand } from '../commands/command-context';
import { ConcentrationChip } from '../components/chips';
import { SectionLabel } from '../components/SectionLabel';
import { useCharacter } from '../hooks/useCharacter';
import { InjuryPicker } from './InjuryPicker';
import { EffectEditor, type EffectEditorRequest } from './EffectEditor';
import { effectImpact, effectTimingText, remainingEffectTime } from './effects-model';
import { RollReminders } from './RollReminders';
import { StatusLink } from '../compendium/StatusText';
import { statusForEffect } from '../compendium/status-model';

/** The effect's name, opening its Compendium page when the app has one for it. */
function EffectName({ effect }: { effect: { name: string; sourceId?: string | undefined } }) {
  const status = statusForEffect(effect);
  return status ? <StatusLink statusId={status.id}>{effect.name}</StatusLink> : effect.name;
}

const conditionSummary = (condition: string) =>
  registry.entries.has(`condition.${condition}`)
    ? registry.get('condition', `condition.${condition}`).summary?.effect
    : undefined;

function EffectRow({
  effect,
  onEdit,
  onEnd,
}: {
  effect: ActiveEffect;
  onEdit: (button: HTMLElement) => void;
  onEnd: () => void;
}) {
  const { state } = useCharacter();
  const impact = effectImpact(effect, conditionSummary);
  const kind = effect.injury ? 'injury' : 'effect';
  return (
    <li
      className={cx(
        'flex min-w-0 items-center gap-2 rounded-card border bg-surface px-3 py-1',
        effect.injury ? 'border-border' : 'border-magic/60',
      )}
    >
      <div className="min-w-0 flex-1 text-sm">
        <p className="wrap-anywhere text-text">
          <EffectName effect={effect} />
        </p>
        {impact.length > 0 && (
          <ul aria-label={`What ${effect.name} changes`} className="text-xs text-text">
            {impact.map((line) => (
              <li key={line} className="wrap-anywhere">
                {line}
              </li>
            ))}
          </ul>
        )}
        {!effect.injury && (
          <p className="text-xs text-magic">
            {effectTimingText(effect, state.live)}
            {effect.concentration && ' · Ends with your concentration'}
          </p>
        )}
        {effect.note && <p className="wrap-anywhere text-xs text-text-muted">{effect.note}</p>}
      </div>
      <button
        type="button"
        aria-label={`Edit ${kind}: ${effect.name}`}
        onClick={(event) => onEdit(event.currentTarget)}
        className="min-h-11 min-w-11 shrink-0 rounded-btn px-2 text-sm text-accent"
      >
        Edit
      </button>
      <button
        type="button"
        aria-label={effect.injury ? `Healed: ${effect.name}` : `End effect: ${effect.name}`}
        onClick={onEnd}
        className="min-h-11 min-w-11 shrink-0 rounded-btn px-2 text-sm text-accent"
      >
        {effect.injury ? 'Healed' : 'End'}
      </button>
    </li>
  );
}

/** Concentration is the caster's state; this list contains only effects on this character. */
export function LiveEffects() {
  const { state } = useCharacter();
  const { run } = useCommand();
  const concentrationSection = useRef<HTMLElement>(null);
  const effectsSection = useRef<HTMLElement>(null);
  const [editor, setEditor] = useState<EffectEditorRequest>();
  const injuriesSection = useRef<HTMLElement>(null);
  const [pickingInjury, setPickingInjury] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const openEditor = (request: EffectEditorRequest, button: HTMLElement) => {
    opener.current = button;
    setEditor(request);
  };
  // The opener may vanish (an edit that ends the effect); fall back to the section.
  const editorReturn = () =>
    opener.current?.isConnected ? opener.current : effectsSection.current;
  const { live } = state;
  const effects = live.effects.filter(({ injury }) => !injury);
  const injuries = live.effects.filter(({ injury }) => injury);
  const restore = (section: HTMLElement | null) => () => {
    requestAnimationFrame(() => section?.focus());
  };

  return (
    <>
      <section
        ref={concentrationSection}
        tabIndex={-1}
        aria-label="Concentration"
        className="flex min-w-0 flex-col gap-2"
      >
        <SectionLabel>Concentration</SectionLabel>
        {live.concentration ? (
          <ConcentrationChip
            name={registry.get('spell', live.concentration.spellId).name}
            remaining={remainingEffectTime(live.concentration.endsAt, live, 'No timer')}
            onEnd={() =>
              run(
                endConcentration,
                null,
                concentrationSection.current ?? undefined,
                restore(concentrationSection.current),
              )
            }
            className="max-w-full self-start"
          />
        ) : (
          <p className="text-sm text-text-muted">None</p>
        )}
      </section>
      <section
        ref={effectsSection}
        tabIndex={-1}
        aria-label="Effects on you"
        className="flex min-w-0 flex-col gap-2"
      >
        <div className="flex min-w-0 items-center justify-between gap-2">
          <SectionLabel>Effects on you</SectionLabel>
          <button
            type="button"
            onClick={(event) => openEditor({ kind: 'add' }, event.currentTarget)}
            className="-my-2 inline-flex min-h-11 items-center gap-1 rounded-btn px-2 text-sm text-accent"
          >
            <Plus size={16} aria-hidden />
            Add effect
          </button>
        </div>
        {effects.length === 0 ? (
          <p className="text-sm text-text-muted">None</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {effects.map((effect) => (
              <EffectRow
                key={effect.id}
                effect={effect}
                onEdit={(button) => openEditor({ kind: 'edit', effectId: effect.id }, button)}
                onEnd={() =>
                  run(
                    removeEffect,
                    { effectId: effect.id },
                    effectsSection.current ?? undefined,
                    restore(effectsSection.current),
                  )
                }
              />
            ))}
          </ul>
        )}
        {live.combat && (live.concentration || effects.length > 0) && (
          <p className="text-xs text-text-muted">
            Timers follow game time. Later Start Turn and End combat each advance 6 seconds.
          </p>
        )}
      </section>
      <section
        ref={injuriesSection}
        tabIndex={-1}
        aria-label="Injuries"
        className="flex min-w-0 flex-col gap-2"
      >
        <div className="flex min-w-0 items-center justify-between gap-2">
          <SectionLabel>Injuries</SectionLabel>
          <button
            type="button"
            onClick={() => setPickingInjury(true)}
            className="-my-2 inline-flex min-h-11 items-center gap-1 rounded-btn px-2 text-sm text-accent"
          >
            <Plus size={16} aria-hidden />
            Add injury
          </button>
        </div>
        {injuries.length === 0 ? (
          <p className="text-sm text-text-muted">None</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {injuries.map((injury) => (
              <EffectRow
                key={injury.id}
                effect={injury}
                onEdit={(button) => openEditor({ kind: 'edit', effectId: injury.id }, button)}
                onEnd={() =>
                  run(
                    removeEffect,
                    { effectId: injury.id },
                    injuriesSection.current ?? undefined,
                    restore(injuriesSection.current),
                  )
                }
              />
            ))}
          </ul>
        )}
      </section>
      <RollReminders />
      {pickingInjury && (
        <InjuryPicker
          onClose={() => setPickingInjury(false)}
          returnFocusTo={() => injuriesSection.current}
        />
      )}
      {editor && (
        <EffectEditor
          key={editor.kind === 'edit' ? editor.effectId : 'add'}
          request={editor}
          onClose={() => setEditor(undefined)}
          returnFocusTo={editorReturn}
        />
      )}
    </>
  );
}
