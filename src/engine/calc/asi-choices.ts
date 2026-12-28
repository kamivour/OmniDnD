import type { Registry } from '../registry';
import type { CharacterBuild } from '../schema';
import type { Ability } from './abilities';
import { bonusFeatIds, ownedFeats } from './feat-records';
import { earnedScore } from './item-bonuses';
import { asiLevels } from './level-choices';
import type { Sheet } from './sheet';

/**
 * Legacy feats have no class/level provenance: allocate each once, in recorded class order.
 * Feats marked as extra (from a race or the DM) use no improvement.
 */
export function openAsiChoices(build: CharacterBuild, registry: Registry) {
  const used = new Set(build.abilityScores.bonuses.map((bonus) => bonus.source));
  const available = build.classes.flatMap(({ classId, level }) => {
    const name = registry.get('class', classId).name;
    return asiLevels(classId)
      .filter((at) => at <= level && !used.has(`ASI: ${name} ${at}`))
      .map((at) => ({ classId, level: at }));
  });
  const extra = new Set(bonusFeatIds(build));
  const feats = ownedFeats(build, registry).filter(({ id }) => !extra.has(id)).length;
  return available.slice(feats);
}

/** The score a late improvement or feat raises: before Primal Champion and magic items. */
export function improvableScore(abilities: Sheet['abilities'], ability: Ability): number {
  const primal = abilities[ability].score.parts.find(({ label }) => label === 'Primal Champion');
  return earnedScore(abilities, ability) - (primal?.value ?? 0);
}
