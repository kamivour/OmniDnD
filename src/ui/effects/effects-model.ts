import { formatDuration } from '../../engine/clock';
import { EFFECT_TRIGGER_LABEL } from '../../engine/commands/effects';
import { SECONDS_PER_ROUND } from '../../engine/rules2014';
import { skillName } from '../format';
import type { ActiveEffect, FeatureDefenses, LiveState, Modifier } from '../../engine/schema';

/** A dependent effect cannot outlast the concentration that keeps it active. */
export function effectDeadline(effect: ActiveEffect, live: LiveState): number | undefined {
  const parent = effect.concentration ? live.concentration?.endsAt : undefined;
  if (effect.endsAt === undefined) return parent;
  return parent === undefined ? effect.endsAt : Math.min(effect.endsAt, parent);
}

/** Display the saved game-time deadline; never start a real-time countdown. */
export function remainingEffectTime(
  endsAt: number | undefined,
  live: Pick<LiveState, 'clock' | 'combat'>,
  untimed = 'Until removed',
): string {
  if (endsAt === undefined) return untimed;
  const seconds = Math.max(0, endsAt - live.clock.seconds);
  if (seconds === 0) return 'Expired';
  if (!live.combat) return `${formatDuration(seconds)} left`;
  const rounds = Math.ceil(seconds / SECONDS_PER_ROUND);
  return `${rounds} ${rounds === 1 ? 'round' : 'rounds'} left`;
}

/** Remaining time plus any turn or rest trigger, for the effect list. */
export function effectTimingText(effect: ActiveEffect, live: LiveState): string {
  const deadline = effectDeadline(effect, live);
  const trigger = effect.endsOn ? EFFECT_TRIGGER_LABEL[effect.endsOn.event] : undefined;
  if (!trigger) return remainingEffectTime(deadline, live);
  if (deadline === undefined) return trigger.charAt(0).toUpperCase() + trigger.slice(1);
  return `${remainingEffectTime(deadline, live)}, or ${trigger}`;
}

const DEFENSE_LABEL = {
  resistances: 'Resistant',
  immunities: 'Immune',
  vulnerabilities: 'Vulnerable',
} as const;

/** Damage defenses from features and current effects, as short reminder lines. */
export function damageDefenseLines(
  sources: readonly { defenses?: FeatureDefenses | undefined }[],
): string[] {
  return (Object.keys(DEFENSE_LABEL) as (keyof typeof DEFENSE_LABEL)[]).flatMap((kind) => {
    const types = [...new Set(sources.flatMap(({ defenses }) => defenses?.[kind] ?? []))];
    return types.length > 0 ? [`${DEFENSE_LABEL[kind]}: ${types.join(', ')}`] : [];
  });
}

const MODIFIER_TARGET: Record<Modifier['target'], string> = {
  ac: 'AC',
  initiative: 'initiative',
  speed: 'ft speed',
  saves: 'saving throws',
  checks: 'ability checks',
  'unproficient-checks': 'checks without proficiency',
  hp: 'max HP',
};

function formulaText(value: Modifier['value']): string {
  if (typeof value === 'number') return value < 0 ? `−${-value}` : `+${value}`;
  if ('abilityMod' in value) {
    const plus = value.plus ? ` +${value.plus}` : '';
    return `+${value.abilityMod} modifier${plus}`;
  }
  if ('proficiency' in value) {
    return value.proficiency === 'full'
      ? '+proficiency bonus'
      : `+${value.proficiency} proficiency bonus`;
  }
  return '+level bonus';
}

/** What an effect changes, in short lines: conditions with their summary, numbers, defenses. */
export function effectImpact(
  effect: Pick<ActiveEffect, 'conditions' | 'modifiers' | 'defenses' | 'skillRolls'>,
  conditionSummary: (condition: string) => string | undefined,
): string[] {
  const conditions = effect.conditions.map((condition) => {
    const name = condition.charAt(0).toUpperCase() + condition.slice(1);
    const summary = conditionSummary(condition);
    return summary ? `${name}: ${summary}` : name;
  });
  const modifiers = effect.modifiers.map(
    ({ target, value }) => `${formulaText(value)} ${MODIFIER_TARGET[target]}`,
  );
  const saves = effect.defenses?.saveAdvantages?.length
    ? [`Advantage on saves against ${effect.defenses.saveAdvantages.join(', ')}`]
    : [];
  const immune = effect.defenses?.conditionImmunities?.length
    ? [`Cannot be ${effect.defenses.conditionImmunities.join(' or ')}`]
    : [];
  const skills = Object.entries(effect.skillRolls ?? {}).map(
    ([skill, roll]) => `${skillName(skill)} checks: ${roll}`,
  );
  return [
    ...conditions,
    ...modifiers,
    ...skills,
    ...damageDefenseLines([effect]),
    ...saves,
    ...immune,
    ...(effect.defenses?.magicalSleepImmunity ? ['Magic cannot put you to sleep'] : []),
  ];
}
