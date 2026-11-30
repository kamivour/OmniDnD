import type { Registry } from '../registry';
import { CLASS_START } from './class-start';
import { MULTICLASS_RULES } from './multiclass';
import { EXPERTISE_TOTALS } from './pending-choices';
import { proficiencyPickProblem } from './proficiencies';
import type { CharacterState, Sheet } from './sheet';
import type { ReviewFinding } from './character-review';

type CountKind = 'skills' | 'languages';

/** Mixed choices (such as Samurai's skill or language) have a range, not an exact count. */
function proficiencyBudget({ build }: CharacterState, sheet: Sheet, registry: Registry) {
  const [first, ...later] = build.classes;
  const start = first && CLASS_START[first.classId];
  if (!start || later.some(({ classId }) => !MULTICLASS_RULES[classId])) return;
  const race = registry.get('race', build.subraceId ?? build.raceId);
  const background = registry.get('background', build.backgroundId);
  const startSkills =
    start.skills.count +
    background.skills.length +
    (background.skillChoices ?? 0) +
    later.filter(({ classId }) => MULTICLASS_RULES[classId]?.skill !== undefined).length;
  const startLanguages = race.languages.length + (background.languageChoices ?? 0);
  const sharedChoices = sheet.features.reduce(
    (count, { def }) =>
      count +
      (def.proficiencies?.choose ?? [])
        .filter(({ kinds }) => kinds.includes('skill') && kinds.includes('language'))
        .reduce((sum, row) => sum + row.count, 0),
    0,
  );
  const budget = (key: CountKind, kind: 'skill' | 'language', base: number) => {
    let min = base;
    let max = base;
    for (const { def } of sheet.features) {
      const grant = def.proficiencies;
      const fixed = grant?.[key]?.length ?? 0;
      min += fixed;
      max += fixed;
      for (const row of grant?.choose ?? []) {
        if (!row.kinds.includes(kind)) continue;
        if (row.kinds.length === 1) min += row.count;
        max += row.count;
      }
      // Older feats may store their picks directly on the build.
      if (key === 'skills' && !grant?.choose?.some((row) => row.kinds.includes('skill'))) {
        max += def.grants?.skills ?? 0;
      }
      if (key === 'languages' && !grant?.choose?.some((row) => row.kinds.includes('language'))) {
        // These 2014 choices can be recorded as languages or represented by the feature alone.
        if (def.id === 'feature.feat.linguist') max += 3;
        if (def.id === 'feature.ranger.favored-enemy')
          max +=
            1 +
            Number(levelFor(build, 'class.ranger') >= 6) +
            Number(levelFor(build, 'class.ranger') >= 14);
        if (def.id === 'feature.druid.druidic' || def.id === 'feature.rogue.thieves-cant') max++;
      }
    }
    return { min, max };
  };
  return {
    skills: budget('skills', 'skill', startSkills),
    languages: budget('languages', 'language', startLanguages),
    sharedChoices,
  };
}

const levelFor = (build: CharacterState['build'], id: string) =>
  build.classes.find(({ classId }) => classId === id)?.level ?? 0;

const normalize = (value: string) => value.trim().toLowerCase();

const titleCase = (value: string) =>
  value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

/** Where Verify sends people to change saved proficiencies by hand. */
const EDITOR = 'Sheet › Edit character › Proficiencies and languages';

function excessDetail(build: CharacterState['build'], sheet: Sheet, kind: CountKind): string {
  const base = new Set(build.proficiencies[kind].map(normalize));
  const label = (value: string) => (kind === 'skills' ? titleCase(value) : value);
  const ticked = [...new Set(build.proficiencies[kind])].map(label);
  const additions = new Set(
    sheet.grantedProficiencies
      .filter((entry) => entry.kind === kind && !base.has(normalize(entry.value)))
      .map(({ value }) => label(value)),
  );
  const where =
    kind === 'skills'
      ? `untick the extra ones under Skill proficiency in ${EDITOR}`
      : `delete the extra lines under Languages in ${EDITOR}`;
  return [
    `Saved by hand: ${ticked.join(', ') || 'none'}.`,
    ...(additions.size ? [`Saved features add ${[...additions].join(', ')}.`] : []),
    `Fix: ${where}. Keep them only if your DM allowed them.`,
  ].join(' ');
}

export function reviewProficiencies(
  state: CharacterState,
  sheet: Sheet,
  registry: Registry,
): ReviewFinding[] {
  const { build } = state;
  const findings: ReviewFinding[] = [];
  const add = (id: string, status: ReviewFinding['status'], title: string, detail: string) =>
    findings.push({ id, group: 'Proficiencies', status, title, detail, route: 'sheet' });
  const budget = proficiencyBudget(state, sheet, registry);
  const skillCount = new Set(sheet.proficiencies.skills).size;
  const languageCount = new Set(sheet.proficiencies.languages.map(normalize)).size;
  if (!budget) {
    add(
      'proficiency-budget',
      'review',
      'Skill and language limits are not checked',
      'The app has no starting proficiency data for one of your classes. Count skills and languages by hand with your DM.',
    );
  } else {
    for (const [key, count, label] of [
      ['skills', skillCount, 'skills'],
      ['languages', languageCount, 'languages'],
    ] as const) {
      const { min, max } = budget[key];
      if (count > max)
        add(
          `proficiency-${key}`,
          'excess',
          `Too many ${label}: ${count} saved, your build gives up to ${max}`,
          excessDetail(build, sheet, key),
        );
      if (count < min)
        add(
          `proficiency-${key}`,
          'missing',
          `Missing ${label}: ${count} saved, your build gives ${min}`,
          key === 'skills'
            ? `Fix: pick the open skill choices under To do, or tick them under Skill proficiency in ${EDITOR}.`
            : `Fix: pick the open language choices under To do, or add them under Languages in ${EDITOR}.`,
        );
    }
    const combinedMax = budget.skills.max + budget.languages.max - budget.sharedChoices;
    if (
      budget.sharedChoices > 0 &&
      skillCount <= budget.skills.max &&
      languageCount <= budget.languages.max &&
      skillCount + languageCount > combinedMax
    )
      add(
        'proficiency-shared',
        'excess',
        `Too many skills and languages together: ${skillCount + languageCount} saved, up to ${combinedMax}`,
        `A choice of "a skill or a language" counts only once. Fix: remove one extra skill or language in ${EDITOR}.`,
      );
  }

  const nameOf = (id: string) => registry.entries.get(id)?.name ?? titleCase(id);
  const listFor = (id: string) => (id.startsWith('item.') ? 'Tool' : 'Skill');
  const trained = new Set<string>([...sheet.proficiencies.skills, ...sheet.proficiencies.tools]);
  for (const id of new Set(sheet.proficiencies.expertise)) {
    if (!trained.has(id))
      add(
        `expertise-${id}`,
        'review',
        `${nameOf(id)} has Expertise but no proficiency`,
        `Expertise only doubles a proficiency you already have. Fix: in ${EDITOR}, tick ${nameOf(id)} under ${listFor(id) === 'Tool' ? 'Tool and instrument' : 'Skill'} proficiency, or untick it under ${listFor(id)} Expertise.`,
      );
  }
  const expertiseClasses = build.classes.flatMap(({ classId, level }) => {
    const count = EXPERTISE_TOTALS[classId]?.findLast(([at]) => at <= level)?.[1] ?? 0;
    return count
      ? [{ name: `${registry.entries.get(classId)?.name ?? classId} ${level}`, count }]
      : [];
  });
  const classExpertise = expertiseClasses.reduce((sum, { count }) => sum + count, 0);
  const savedExpertise = [...new Set(build.proficiencies.expertise)];
  if (savedExpertise.length > classExpertise) {
    const names = savedExpertise.map(nameOf);
    add(
      'expertise-count',
      'review',
      classExpertise
        ? `${savedExpertise.length} Expertise saved (${names.join(', ')}), but your classes give ${classExpertise}`
        : `${names.join(', ')} ${names.length === 1 ? 'has' : 'have'} Expertise, but no class you have gives it`,
      `${classExpertise ? `Expertise comes from ${expertiseClasses.map(({ name }) => name).join(', ')}. ` : ''}Fix: in ${EDITOR}, untick the extra entries under Skill Expertise or Tool Expertise. Keep them only if a feat, trait or your DM gave them.`,
    );
  }

  const savedPicks = Object.entries(build.proficiencyPicks ?? {});
  for (const [id, picks] of savedPicks) {
    const def = sheet.features.find((feature) => feature.def.id === id)?.def;
    const problem = def
      ? proficiencyPickProblem(def, picks, registry, new Set(sheet.proficiencies.skills))
      : 'This trait or feature is no longer active on the character.';
    if (problem)
      findings.push({
        id: `proficiency-pick:${id}`,
        group: 'Proficiencies',
        status: 'review',
        title: def?.name ?? registry.entries.get(id)?.name ?? id,
        detail: problem,
        route: 'todo',
      });
  }
  return findings;
}
