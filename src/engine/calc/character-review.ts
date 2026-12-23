import { containerChecks } from '../commands/inventory';
import { characterRegistry, type Registry } from '../registry';
import { ExportFileSchema, SCHEMA_VERSION } from '../schema';
import { AbilityBasesSchema, abilityBaseIssues } from './ability-methods';
import { attunedItems } from './attunement';
import { sourceAllows } from './campaign-rules';
import { resolveCompanion } from './companion-profiles';
import { companionStats } from './companions';
import { featSpellPickProblem, featSpellSources, wizardSpellbook } from './feat-spells';
import { featureResource } from './features';
import { averageHpRoll, type HitDie } from './hp';
import {
  activeInfusions,
  artificerLevel,
  infusionLimit,
  infusionOptionIds,
  INFUSION_PREFIX,
  infusionsKnownAt,
} from './infusions';
import { containerLoads } from './inventory-weight';
import { asiLevels } from './level-choices';
import { ownedItemDef } from './magic-equipment';
import { meetsMinimum, minimumText, MULTICLASS_RULES } from './multiclass';
import { overrideTargets } from './override-targets';
import { pendingChoices } from './pending-choices';
import { reviewProficiencies } from './review-proficiencies';
import { computeSheet, type CharacterState, type Sheet } from './sheet';
import { spellSelectionCountWarning, spellSelectionDetails } from './spell-selections';

export const REVIEW_GROUPS = [
  ['Build & stats', 'sheet'],
  ['Proficiencies', 'sheet'],
  ['Spells', 'spells'],
  ['Features & resources', 'features'],
  ['Inventory', 'inventory'],
  ['Companions', 'companions'],
] as const;

type ReviewGroup = (typeof REVIEW_GROUPS)[number][0];
export interface ReviewFinding {
  id: string;
  group: ReviewGroup;
  status: 'missing' | 'excess' | 'review';
  title: string;
  detail: string;
  route: (typeof REVIEW_GROUPS)[number][1] | 'todo' | 'combat';
}

/** Findings say what is wrong in the title and how to fix it in the detail. */
const EDIT = 'Sheet › Edit character';

type ReviewContext = CharacterState & { sheet: Sheet; registry: Registry };
type AddFinding = (
  id: string,
  status: ReviewFinding['status'],
  title: string,
  detail: string,
  route?: ReviewFinding['route'],
) => void;

function reviewBuild(ctx: ReviewContext, add: AddFinding) {
  const { build, live, campaign, registry, sheet } = ctx;
  const scores = AbilityBasesSchema.safeParse(build.abilityScores.base);
  const issues = scores.success
    ? abilityBaseIssues(campaign.abilityMethod, scores.data)
    : ['Base scores fall outside the standard 2014 range of 3–18'];
  for (const [index, issue] of issues.entries())
    add(
      `base-scores:${index}`,
      'review',
      issue,
      `Fix: correct the base scores in ${EDIT}. Leave them if your DM allowed this method or roll.`,
    );

  const originIds = [
    build.raceId,
    build.subraceId,
    build.backgroundId,
    ...build.classes.flatMap(({ classId, subclassId }) => [classId, subclassId]),
  ];
  for (const id of new Set(originIds)) {
    if (id === undefined) continue;
    const row = registry.entries.get(id);
    if (!row || !sourceAllows(campaign, row))
      add(
        `origin:${id}`,
        'review',
        `${row?.name ?? id} is not available in this campaign`,
        `Its book is turned off in the campaign, or the app does not have it. Fix: turn the book on in the campaign settings, or pick another option in ${EDIT}.`,
      );
  }

  const race = build.subraceId && registry.get('race', build.subraceId);
  if (race && race.subraceOf !== build.raceId)
    add(
      'subrace-parent',
      'review',
      `Subrace ${race.name} does not belong to the saved race`,
      `Fix: pick a matching race and subrace in ${EDIT}.`,
    );
  const classIds = new Set<string>();
  for (const { classId, subclassId, level } of build.classes) {
    const def = registry.get('class', classId);
    if (classIds.has(classId))
      add(
        `class-duplicate:${classId}`,
        'review',
        `${def.name} is listed twice`,
        `Fix: keep one ${def.name} entry with all its levels in ${EDIT}.`,
      );
    classIds.add(classId);
    if (subclassId) {
      const subclass = registry.get('subclass', subclassId);
      if (subclass.classId !== classId)
        add(
          `subclass:${classId}`,
          'review',
          `${subclass.name} is a ${registry.get('class', subclass.classId).name} subclass, not ${def.name}`,
          `Fix: pick a ${def.name} subclass in ${EDIT}.`,
        );
      else if (level < def.subclassLevel)
        add(
          `subclass:${classId}`,
          'review',
          `${def.name} ${level} is too low for ${subclass.name}`,
          `${def.name} gets a subclass at level ${def.subclassLevel}. Fix: remove the subclass or raise the level in ${EDIT}.`,
        );
    }
    const rule = MULTICLASS_RULES[classId];
    if (
      build.classes.length > 1 &&
      rule &&
      !meetsMinimum(rule, (ability) => sheet.abilities[ability].score.value)
    )
      add(
        `multiclass:${classId}`,
        'review',
        `Scores are too low to multiclass into ${def.name} (needs ${minimumText(rule)})`,
        'Ignore this if your scores met it when you took the class. Otherwise ask your DM.',
      );
  }

  const asiSources = new Set(
    build.classes.flatMap(({ classId, level }) =>
      asiLevels(classId)
        .filter((at) => at <= level)
        .map((at) => `ASI: ${registry.get('class', classId).name} ${at}`),
    ),
  );
  const spentAsis = new Map<string, number[]>();
  for (const { source, value } of build.abilityScores.bonuses) {
    if (source.startsWith('ASI:')) spentAsis.set(source, [...(spentAsis.get(source) ?? []), value]);
  }
  for (const [source, values] of spentAsis) {
    const level = source.slice('ASI:'.length).trim();
    if (!asiSources.has(source))
      add(
        `asi:${source}`,
        'review',
        `${level} does not give an Ability Score Improvement`,
        `Fix: remove this bonus or move it to a level that gives one in ${EDIT}.`,
      );
    else if (
      values.some((value) => value !== 1 && value !== 2) ||
      values.reduce((sum, value) => sum + value, 0) !== 2
    )
      add(
        `asi:${source}`,
        'review',
        `${level} improvement adds ${values.map((value) => `+${value}`).join(' and ')}`,
        `An improvement gives +2 to one score or +1 to two scores. Fix: correct it in ${EDIT}.`,
      );
  }

  for (const entry of build.hpEntries) {
    const die = Number(registry.get('class', entry.classId).hitDie.slice(1)) as HitDie;
    const expected =
      entry.method === 'max' ? die : entry.method === 'average' ? averageHpRoll(die) : undefined;
    const valid =
      expected === undefined ? entry.value >= 1 && entry.value <= die : entry.value === expected;
    if (!valid)
      add(
        `hp-entry:${entry.level}`,
        'review',
        expected === undefined
          ? `Level ${entry.level} HP roll is ${entry.value}, but a d${die} rolls 1–${die}`
          : `Level ${entry.level} HP is ${entry.value}, but the ${entry.method} method gives ${expected}`,
        `Fix: correct the level ${entry.level} HP entry in ${EDIT}. Enter the die result only; the app adds Constitution.`,
      );
  }
  if (live.hp > sheet.maxHp.value)
    add(
      'hp-over-max',
      'excess',
      `Current HP ${live.hp} is above the maximum of ${sheet.maxHp.value}`,
      'Fix: lower current HP on Combat. Temporary HP goes in its own box.',
      'combat',
    );
  for (const [die, spent] of Object.entries(live.hitDiceSpent)) {
    const max = sheet.hitDice.find((entry) => entry.die === die)?.max ?? 0;
    if (spent > max)
      add(
        `hit-dice:${die}`,
        'excess',
        `${spent} ${die} Hit Dice spent, but you have only ${max}`,
        'This happens after class levels change. Fix: take a long rest to reset spent Hit Dice.',
        'combat',
      );
  }
  const overrides = new Map(overrideTargets(ctx).map((target) => [target.path, target.label]));
  for (const [index, { path, note }] of build.overrides.entries())
    add(
      `override:${index}`,
      'review',
      `${overrides.get(path) ?? path} is set by hand`,
      `${note ? `Your note: ${note} ` : ''}This number replaces the app's math. Fix: remove the override on the Sheet when you no longer need it.`,
    );
}

function reviewSpells(ctx: ReviewContext, add: AddFinding) {
  const { build, live, sheet, registry, campaign } = ctx;
  const classes = new Set([
    ...sheet.spellcasting.map(({ classId }) => classId),
    ...build.spells.map(({ classId }) => classId),
  ]);
  for (const classId of classes) {
    const details = spellSelectionDetails(ctx, classId);
    const countWarnings = new Set<string>();
    for (const list of ['cantrips', 'known', 'prepared'] as const) {
      const detail = spellSelectionCountWarning(details, list);
      if (detail) {
        countWarnings.add(detail);
        add(
          `spell-count:${classId}:${list}`,
          'excess',
          detail,
          'Fix: unprepare or forget the extra spells on Spells. Always-prepared subclass spells and feat spells do not count.',
        );
      }
    }
    for (const [index, detail] of details.warnings.entries()) {
      if (!countWarnings.has(detail))
        add(
          `spell-rule:${classId}:${index}`,
          'review',
          detail,
          'Fix: remove or swap the spell on Spells. Keep it only if your DM allowed it.',
        );
    }
    const rows = build.spells.filter((entry) => entry.classId === classId);
    const duplicate = (['known', 'prepared'] as const).some((key) => {
      const ids = rows.flatMap((row) => row[key] ?? []);
      return new Set(ids).size !== ids.length;
    });
    if (duplicate)
      add(
        `spell-duplicates:${classId}`,
        'review',
        `${details.name} lists the same spell twice`,
        'Fix: remove the extra copy on Spells. The same spell from a different class or feat is fine.',
      );
  }
  const featSources = new Set(featSpellSources(ctx).map(({ featureId }) => featureId));
  const book = wizardSpellbook(build);
  for (const [id, picks] of Object.entries(build.featSpells ?? {})) {
    const def = sheet.features.find((feature) => feature.def.id === id)?.def;
    const classId = def?.spells?.castingClassId;
    const subclass = build.classes.find((entry) => entry.classId === classId)?.subclassId;
    const issue =
      def && featSources.has(id)
        ? featSpellPickProblem(registry, campaign, def, picks, subclass, [], book.known)
        : 'The feature that grants these spell choices is not active.';
    if (issue)
      add(
        `feat-spells:${id}`,
        'review',
        def?.name ?? registry.entries.get(id)?.name ?? id,
        issue,
        'todo',
      );
  }
  live.slotsUsed.forEach((spent, level) => {
    const max = sheet.slots.max[level] ?? 0;
    if (spent > max)
      add(
        `slots:${level}`,
        'excess',
        `${spent} level ${level} slots used, but you have only ${max}`,
        'This happens after class levels change. Fix: take a long rest, or restore the extra slots on Spells.',
      );
  });
  const pactMax = sheet.slots.pact?.count ?? 0;
  if ((live.pactSlotsUsed ?? 0) > pactMax)
    add(
      'pact-slots',
      'excess',
      `${live.pactSlotsUsed} Pact slots used, but you have only ${pactMax}`,
      'Fix: take a short or long rest, or restore the extra Pact slots on Spells.',
    );
}

function reviewFeatures(ctx: ReviewContext, add: AddFinding) {
  const { build, live, sheet, registry, campaign } = ctx;
  for (const id of new Set(build.featureIds)) {
    const def = registry.entries.get(id);
    if (!def || !sourceAllows(campaign, def))
      add(
        `source:${id}`,
        'review',
        `${def?.name ?? id} is not available in this campaign`,
        `Its book is turned off in the campaign, or the app does not have it. Fix: turn the book on in the campaign settings, or remove the feature in ${EDIT}.`,
      );
  }
  for (const id of Object.keys(live.featureUsesSpent)) {
    const uses = featureResource(sheet.features, live, id);
    if (uses && uses.spent > uses.max)
      add(
        `feature-uses:${id}`,
        'excess',
        `${registry.get('feature', id).name}: ${uses.spent} uses spent, but you have only ${uses.max}`,
        'This happens after the build changes. Fix: rest, or restore the extra uses on Features.',
      );
  }
  const known = [...new Set(build.featureIds.filter((id) => id.startsWith(INFUSION_PREFIX)))];
  const level = artificerLevel(build);
  const knownMax = infusionsKnownAt(level);
  if (known.length > knownMax)
    add(
      'infusions-known',
      'excess',
      `${known.length} infusions known, but Artificer ${level} knows ${knownMax}`,
      'Each Replicate Magic Item recipe counts as one. Fix: remove the extra infusions under To do.',
      'todo',
    );
  if (known.length) {
    const eligible = new Set(infusionOptionIds(registry, campaign, level));
    for (const id of known.filter((id) => !eligible.has(id)))
      add(
        `infusion-option:${id}`,
        'review',
        `${registry.entries.get(id)?.name ?? id} is not available at Artificer ${level}`,
        'It needs a higher Artificer level, or its book is turned off. Fix: swap it under To do.',
        'todo',
      );
  }
  const active = activeInfusions(build, live).length;
  if ((live.infusions?.length ?? 0) > active)
    add(
      'infusions-stale',
      'review',
      'Some infusions point to missing or repeated items',
      'Fix: end those infusions on Inventory.',
      'inventory',
    );
  const activeMax = infusionLimit(build);
  if (active > activeMax)
    add(
      'infusions-active',
      'excess',
      `${active} infusions active, but the limit is ${activeMax}`,
      'Fix: end the extra infusions on Inventory.',
      'inventory',
    );
  const expired = live.effects.filter(
    ({ endsAt }) => endsAt !== undefined && endsAt <= live.clock.seconds,
  );
  for (const effect of expired)
    add(
      `effect:${effect.id}`,
      'review',
      `${effect.name} has run out but is still on`,
      'Its end time has passed on the Game Clock. Fix: end it on Combat, or extend it if it still applies.',
      'combat',
    );
}

function reviewInventory(ctx: ReviewContext, add: AddFinding) {
  const { build, live, sheet, registry } = ctx;
  const attuned = attunedItems(ctx).length;
  if (attuned > sheet.attunementLimit)
    add(
      'attunement',
      'excess',
      `${attuned} items attuned, but the limit is ${sheet.attunementLimit}`,
      'Used-up items still count while marked attuned. Fix: end attunement to the extra items on Inventory.',
    );
  for (const item of build.items) {
    const def = ownedItemDef(item, registry);
    const record = live.items[item.instanceId];
    const name = def.name;
    if (def.charges && record?.charges !== undefined && record.charges > def.charges.max)
      add(
        `charges:${item.instanceId}`,
        'excess',
        `${name} has ${record.charges} charges, but holds at most ${def.charges.max}`,
        'Fix: set the charges on Inventory.',
      );
    if (record?.qty === 0 && (record.equipped || record.attuned))
      add(
        `depleted:${item.instanceId}`,
        'review',
        `${name} is used up but still ${record.attuned ? 'attuned' : 'equipped'}`,
        'Fix: unequip it or end attunement on Inventory, or raise its quantity if you still have it.',
      );
    for (const check of containerChecks(ctx, item.instanceId, item.container))
      add(
        `container:${item.instanceId}`,
        'review',
        `${name} is stored inside a container that does not work`,
        `${check.reason}. Fix: move it to another container on Inventory.`,
      );
  }
  for (const { instanceId, name, pounds, capacityPounds, overCapacity } of containerLoads(
    ctx,
    registry,
  )) {
    if (overCapacity)
      add(
        `capacity:${instanceId}`,
        'excess',
        `${name} holds ${pounds} lb, but fits only ${capacityPounds} lb`,
        'Fix: move some items out on Inventory. Ask your DM what happens to an overfull container.',
      );
  }
}

function reviewCompanions(ctx: ReviewContext, add: AddFinding) {
  const limits = new Map<string, { count: number; max: number; name: string }>();
  for (const stored of ctx.build.companions ?? []) {
    const live = ctx.live.companions?.[stored.id];
    if (live?.status !== 'active') continue;
    const companion = resolveCompanion(stored, ctx);
    const { maxHp } = companionStats(companion, ctx);
    if (live.hp > maxHp)
      add(
        `companion-hp:${stored.id}`,
        'excess',
        `${companion.name} has ${live.hp} HP, but its maximum is ${maxHp}`,
        'Fix: lower its HP on Companions.',
      );
    if (live.hp === 0 || (live.endsAt !== undefined && live.endsAt <= ctx.live.clock.seconds))
      add(
        `companion-active:${stored.id}`,
        'review',
        live.hp === 0
          ? `${companion.name} is at 0 HP but still active`
          : `${companion.name}'s time is up but it is still active`,
        'Fix: dismiss it on Companions, or keep it if your DM says it stays.',
      );
    for (const use of companion.uses) {
      const spent = live.usesSpent[use.id] ?? 0;
      if (spent > use.max)
        add(
          `companion-use:${stored.id}:${use.id}`,
          'excess',
          `${companion.name}: ${use.name} used ${spent} times, but it has ${use.max}`,
          'Fix: restore the extra uses on Companions, or rest.',
        );
    }
    const limit = companion.limit;
    if (!limit) continue;
    const current = limits.get(limit.key);
    limits.set(limit.key, {
      count: (current?.count ?? 0) + 1,
      max: Math.max(current?.max ?? 0, limit.max),
      name: companion.name,
    });
  }
  for (const [key, { count, max, name }] of limits) {
    if (count > max)
      add(
        `companion-limit:${key}`,
        'excess',
        `${count} companions like ${name} are active, but only ${max} allowed`,
        'Fix: dismiss the extra companions on Companions.',
      );
  }
}

/** Inspect a snapshot using 2014 rules and the campaign's enabled options. Review never edits it. */
export function verifyCharacter(
  state: CharacterState,
  bundled: Registry,
  sheet?: Sheet,
): ReviewFinding[] {
  const schema = ExportFileSchema.safeParse({
    app: 'omnidnd',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: '1970-01-01T00:00:00.000Z',
    campaign: state.campaign,
    build: state.build,
    live: state.live,
    events: [],
  });
  if (!schema.success)
    return schema.error.issues.map(({ path, message }, index) => ({
      id: `schema:${index}`,
      group: 'Build & stats',
      status: 'review',
      title: `Broken save data in ${path.join('.')}`,
      detail: `${message}. Fix: undo the last change, or import a working backup.`,
      route: 'sheet',
    }));

  const findings: ReviewFinding[] = [];
  const addFor =
    (group: ReviewGroup, defaultRoute: ReviewFinding['route']): AddFinding =>
    (id, status, title, detail, route = defaultRoute) => {
      findings.push({ id: `${group}:${id}`, group, status, title, detail, route });
    };
  const registry = characterRegistry(bundled, state.build);
  const { build } = state;
  const ids = [
    build.raceId,
    build.backgroundId,
    ...(build.subraceId ? [build.subraceId] : []),
    ...build.classes.flatMap(({ classId, subclassId }) => [
      classId,
      ...(subclassId ? [subclassId] : []),
    ]),
    ...build.items.map(({ itemId }) => itemId),
    ...build.featureIds,
  ];
  const unknown = [...new Set(ids)].filter((id) => !registry.entries.has(id));
  if (unknown.length)
    return unknown.map((id) => ({
      id: `unknown:${id}`,
      group: 'Build & stats',
      status: 'review',
      route: 'sheet',
      title: `The app does not know ${id}`,
      detail: `Other checks wait until this is fixed. Fix: load the homebrew or book that has it, or remove it in ${EDIT}.`,
    }));
  const ctx = { ...state, registry, sheet: sheet ?? computeSheet(state, bundled) };
  reviewBuild(ctx, addFor('Build & stats', 'sheet'));
  findings.push(...reviewProficiencies(state, ctx.sheet, registry));
  reviewSpells(ctx, addFor('Spells', 'spells'));
  reviewFeatures(ctx, addFor('Features & resources', 'features'));
  reviewInventory(ctx, addFor('Inventory', 'inventory'));
  reviewCompanions(ctx, addFor('Companions', 'companions'));

  // Legacy choices can be flattened into the base proficiency list. The budgets above cover
  // skills and languages. Other kinds still need attribution when there is no saved pick.
  for (const item of pendingChoices(state, registry, ctx.sheet)) {
    if (item.optional) continue;
    if (item.kind === 'proficiencies') {
      const choices = ctx.sheet.features.find(({ def }) => def.id === item.featureId)?.def
        .proficiencies?.choose;
      if (
        choices?.some(({ kinds }) => kinds.some((kind) => kind !== 'skill' && kind !== 'language'))
      )
        addFor('Proficiencies', 'todo')(
          `pending:${item.id}`,
          'review',
          item.label,
          'Not picked yet, or saved straight onto an older sheet. Fix: pick it under To do if it is missing.',
        );
      continue;
    }
    const group =
      item.kind === 'subclass' || item.kind === 'asi'
        ? 'Build & stats'
        : item.kind === 'expertise'
          ? 'Proficiencies'
          : item.area === 'spells' || item.kind === 'feat-spells'
            ? 'Spells'
            : 'Features & resources';
    addFor(group, item.area === 'spells' ? 'spells' : 'todo')(
      `pending:${item.id}`,
      'missing',
      item.label,
      `Your levels or features give this choice, and it is not picked yet. Fix: pick it ${item.area === 'spells' ? 'on Spells' : 'under To do'}.`,
    );
  }
  return findings;
}
