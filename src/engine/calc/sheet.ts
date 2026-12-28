import { characterRegistry, type Registry } from '../registry';
import { entryCasting } from './casting';
import {
  DEDICATED_WEAPON,
  MARTIAL_ARTS,
  canDedicateWeapon,
  isMonkWeapon,
  monkWeaponDamage,
  weaponProficient,
} from './monk-weapons';
import { BLADESONG, SONG_OF_VICTORY, bladesongRestriction, hasBladesong } from './bladesong';
import { arcaneArmor, armorWeapon, wornSuit } from './arcane-armor';
import { attunedItems } from './attunement';
import {
  activeItemBonuses,
  equippedItems,
  itemScoreBonus,
  wornArmorItems,
  type EquippedItem,
} from './item-bonuses';
import { wornInfusions, infusionKey, infusionBonus, magicalItem } from './infusions';
import { recordedLevel, xpForLevel } from './advancement';
import { encumbrance, type Encumbrance } from './encumbrance';
import {
  CARRY_PER_STR,
  EXPERTISE_TOTALS,
  HEAVY_ARMOR_SPEED_PENALTY,
  ATTUNEMENT_LIMIT,
  SKILL_ABILITY,
  SKILLS,
  SPEED_ZERO_CONDITIONS,
  type Condition,
  type DamageType,
  type Skill,
  type WeaponProperty,
} from '../rules2014';
import type {
  Campaign,
  CharacterBuild,
  HitDieName,
  ItemDef,
  LiveState,
  Modifier,
  RaceDef,
} from '../schema';
import { ABILITIES, abilityModifier, type Ability } from './abilities';
import { byLevel, characterFeatures, resolveFormula, type CharacterFeature } from './features';
import { bookParts, optionalRules } from './campaign-rules';
import { levelHp, maxHp } from './hp';
import { proficiencyBonus } from './proficiency';
import { breathWeapon, type BreathWeapon } from './ancestry';
import { CLASS_START } from './class-start';
import { MULTICLASS_RULES } from './multiclass';
import { featureProficiencies, type GrantedProficiency, type Proficiencies } from './proficiencies';
import { spellSlots, type SpellSlots } from './slots';
import { sumParts, type Part, type Stat } from './stat';
import { isPreparedCaster2014, preparedLevelPart } from './spell-selections';
import {
  overridePath,
  overrideStat,
  resolveDieOverride,
  type NumberDomain,
} from './value-overrides';

export interface CharacterState {
  campaign: Campaign;
  build: CharacterBuild;
  live: LiveState;
}

export interface SpellcastingStats {
  classId: string;
  ability: Ability;
  saveDc: Stat;
  attack: Stat;
  cantripsKnown?: number;
  spellsKnown?: number;
  preparedLimit?: number;
  maxSpellLevel?: number;
}

export interface WeaponAttack {
  instanceId: string;
  itemId: string;
  name: string;
  type: 'melee' | 'ranged';
  ability: Ability;
  proficient: boolean;
  toHit: Stat;
  /** Absent for the Net. `dice` is absent for a flat-damage weapon (Blowgun). */
  damage?: { dice?: string; bonus: number; type: DamageType };
  /** What the damage bonus holds besides the ability modifier: items, infusions, features. */
  damageParts?: Part[];
  /** Damage added on every hit by features (Improved Divine Smite on melee weapons). */
  extraDamage?: {
    dice: string;
    /** Several types: the player picks one (Nature Domain Divine Strike). */
    type: DamageType | DamageType[];
    source: string;
    oncePerTurn?: true;
  }[];
  /** Extra weapon dice on a critical hit from features, e.g. "1d12" (Savage Attacks). */
  critExtra?: { dice: string; sources: string[] };
  /** The -5 to hit, +10 damage option, already applied to this row's numbers. */
  powerAttack?: { source: string; toHit: number; damageBonus: number };
  versatile?: string;
  range?: { normal: number; long: number };
  properties: WeaponProperty[];
  useNote?: string;
}

/** Everything the engine derives from build + live state. Display only: never stored (DATA.md §4). */
export interface Sheet {
  /** Canonical calculated values and their domains, shared by editors and breakdowns. */
  values: Record<string, { label: string; stat: Stat; domain: NumberDomain }>;
  level: number;
  proficiency: number;
  abilities: Record<Ability, { score: Stat; mod: number; itemBonus?: number }>;
  saves: Record<Ability, Stat & { proficient: boolean }>;
  skills: Record<Skill, Stat & { proficiency: 'none' | 'proficient' | 'expertise' }>;
  passives: { perception: Stat; investigation: Stat; insight: Stat };
  initiative: Stat;
  ac: Stat;
  speed: Stat;
  bladesong?: { concentrationBonus: number };
  arcaneArmor?: NonNullable<ReturnType<typeof arcaneArmor>>;
  stealthMode: 'normal' | 'advantage' | 'disadvantage';
  /** How each skill check is rolled, from gear, Bladesong and current effects. */
  skillModes: Record<Skill, 'normal' | 'advantage' | 'disadvantage'>;
  weaponCriticalAt?: 18 | 19;
  darkvision?: number;
  maxHp: Stat;
  hitDice: { die: HitDieName; max: number }[];
  spellcasting: SpellcastingStats[];
  slots: SpellSlots;
  features: CharacterFeature[];
  /** The build's proficiencies plus what race traits and class features give. */
  proficiencies: Proficiencies;
  /** Proficiencies from features, with the feature that gives each. */
  grantedProficiencies: GrantedProficiency[];
  attacks: WeaponAttack[];
  /** Attacks per Attack action and the features that set it (Extra Attack). */
  attackAction: { count: number; sources: string[] };
  /** Magic items you can attune to at once: 3, more for an artificer from level 10. */
  attunementLimit: number;
  /** Dragonborn Breath Weapon, once a Draconic Ancestry is picked. */
  breathWeapon?: BreathWeapon;
  /** Applied conditions, from `live.conditions` and active effects. */
  conditions: Condition[];
  carryingCapacity: number;
  encumbrance: Encumbrance;
  nextLevelXp?: number;
}

export function computeSheet(state: CharacterState, bundled: Registry): Sheet {
  const registry = characterRegistry(bundled, state.build);
  const sheet = computeValues(state, registry);
  if (safeValues(sheet) || state.build.overrides.length === 0) return sheet;
  // Older exports allow opaque overrides. Preserve their records, but do not let a
  // newly recognized, otherwise well-formed value overflow dependent calculations.
  let accepted: CharacterBuild['overrides'] = [];
  let safe = computeValues({ ...state, build: { ...state.build, overrides: accepted } }, registry);
  if (!safeValues(safe)) return sheet;
  for (const entry of state.build.overrides) {
    const candidate = computeValues(
      {
        ...state,
        build: { ...state.build, overrides: [...accepted, entry] },
      },
      registry,
    );
    if (safeValues(candidate)) {
      accepted = [...accepted, entry];
      safe = candidate;
    }
  }
  return safe;
}

function safeValues(sheet: Sheet): boolean {
  return (
    Number.isSafeInteger(
      sumParts(sheet.hitDice.map((pool) => ({ label: pool.die, value: pool.max }))).value,
    ) &&
    Object.values(sheet.values).every(
      ({ stat }) =>
        Number.isSafeInteger(stat.value) &&
        stat.parts.every((part) => Number.isSafeInteger(part.value)),
    )
  );
}

function computeValues({ campaign, build, live }: CharacterState, registry: Registry): Sheet {
  const values: Sheet['values'] = {};
  const value = (path: string, label: string, base: Stat, domain: NumberDomain = {}): Stat => {
    const stat = overrideStat(build, path, base, domain);
    values[path] = { label, stat, domain };
    return stat;
  };
  const scalar = (path: string, label: string, base: number, domain: NumberDomain = {}) =>
    value(path, label, { value: base, parts: [] }, domain).value;
  const actualLevel = recordedLevel(build);
  const level = value(
    '/level',
    'Character level',
    {
      value: actualLevel,
      parts: build.classes.map((entry) => ({
        label: registry.get('class', entry.classId).name,
        value: entry.level,
      })),
    },
    { min: 1, max: 20 },
  ).value;
  const proficiency = scalar('/proficiency', 'Proficiency bonus', proficiencyBonus(level), {
    min: 0,
  });
  const proficiencyPart: Part = { label: 'Proficiency', value: proficiency };
  const primalChampion = build.classes.some(
    ({ classId, level }) => classId === 'class.barbarian' && level === 20,
  );

  const equipped = equippedItems(build, live, registry);
  const itemBonuses = activeItemBonuses(equipped, live);

  const abilities = Object.fromEntries(
    ABILITIES.map((ability) => {
      const parts = [
        { label: 'Base', value: build.abilityScores.base[ability] },
        ...build.abilityScores.bonuses
          .filter((bonus) => bonus.ability === ability)
          .map((bonus) => ({ label: sourceLabel(bonus.source, registry), value: bonus.value })),
      ];
      if (primalChampion && (ability === 'STR' || ability === 'CON')) {
        const increase = Math.min(4, 24 - sumParts(parts).value);
        if (increase > 0) parts.push({ label: 'Primal Champion', value: increase });
      }
      const itemParts = itemBonuses.score(ability, sumParts(parts).value);
      parts.push(...itemParts);
      const score = value(
        overridePath('abilities', ability, 'score'),
        `${ability} score`,
        sumParts(parts),
        { min: 0 },
      );
      const mod = scalar(
        overridePath('abilities', ability, 'mod'),
        `${ability} modifier`,
        abilityModifier(score.value),
      );
      const itemBonus = score.override ? 0 : itemScoreBonus(itemParts);
      return [ability, { score, mod, ...(itemBonus === 0 ? {} : { itemBonus }) }];
    }),
  ) as Sheet['abilities'];
  const mods = Object.fromEntries(
    ABILITIES.map((ability) => [ability, abilities[ability].mod]),
  ) as Record<Ability, number>;
  const ctx = { mods, proficiency };
  const modPart = (ability: Ability): Part => ({ label: ability, value: mods[ability] });

  const features = characterFeatures(
    build,
    registry,
    ctx,
    level,
    bookParts(campaign, 'TCE').includes('options') && optionalRules(campaign).optionalClassFeatures,
  ).map((feature) => {
    const path = overridePath('features', feature.def.id);
    const result = { ...feature };
    if (feature.uses)
      result.uses = {
        ...feature.uses,
        max: scalar(`${path}/uses/max`, `${feature.def.name} uses maximum`, feature.uses.max, {
          min: 0,
        }),
      };
    if (feature.die) {
      const die = resolveDieOverride(build, `${path}/die`, feature.die);
      result.die = die.value;
      if (die.override) result.dieOverride = die.override;
    }
    return result;
  });
  const activeBladesong = hasBladesong(live) && !bladesongRestriction(build, live, registry);
  const sources: { label: string; modifiers: readonly Modifier[]; level: number }[] = [
    ...features.map(({ def, level }) => ({
      label: def.name,
      modifiers: def.modifiers ?? [],
      level,
    })),
    ...live.effects
      .filter(({ sourceId }) => sourceId !== BLADESONG || activeBladesong)
      .map((effect) => ({
        label: effect.name,
        modifiers: effect.modifiers,
        level: 0,
      })),
  ];
  const modifierParts = (...targets: Modifier['target'][]): Part[] =>
    sources.flatMap(({ label, modifiers, level }) =>
      modifiers
        .filter((modifier) => targets.includes(modifier.target))
        .map((modifier) => ({ label, value: resolveFormula(modifier.value, ctx, level) })),
    );

  const featureIds = new Set(features.map(({ def }) => def.id));
  const songBonus = activeBladesong ? Math.max(1, mods.INT) : 0;
  const victoryBonus = featureIds.has(SONG_OF_VICTORY) ? songBonus : 0;
  const weaponCriticalAt = featureIds.has('feature.fighter.superior-critical')
    ? 18
    : featureIds.has('feature.fighter.improved-critical')
      ? 19
      : undefined;
  const remarkableAthlete = featureIds.has('feature.fighter.remarkable-athlete');
  const unproficientCheckParts = (ability: Ability): Part[] => {
    const halfProficiency = modifierParts('unproficient-checks');
    if (!remarkableAthlete || (ability !== 'STR' && ability !== 'DEX' && ability !== 'CON'))
      return halfProficiency;
    return [
      ...halfProficiency.filter(({ label }) => label !== 'Jack of All Trades'),
      { label: 'Remarkable Athlete', value: Math.ceil(proficiency / 2) },
    ];
  };
  const owned = featureProficiencies(build, features);
  const profs = owned.proficiencies;
  // Class armor and weapons are fixed grants, so they count even when a blank build or an
  // import left them off the stored list: full grants for the first class, multiclass after.
  build.classes.forEach(({ classId }, index) => {
    const grant = index === 0 ? CLASS_START[classId] : MULTICLASS_RULES[classId];
    if (!grant) return;
    const source = registry.entries.get(classId)?.name ?? classId;
    for (const kind of ['armor', 'weapons'] as const)
      for (const value of grant[kind] as string[]) {
        const list = profs[kind] as string[];
        if (list.includes(value)) continue;
        list.push(value);
        owned.granted.push({ kind, value, source });
      }
  });
  const featureSaves = new Set(
    [...featureIds].flatMap((id) => FEATURE_SAVE_PROFICIENCIES[id] ?? []),
  );
  const attunedCount = attunedItems({ build, live }).length;
  const attunedSaveParts: Part[] = features
    .filter(({ def }) => def.attunedSaves && attunedCount > 0)
    .map(({ def }) => ({ label: def.name, value: attunedCount }));
  const saves = Object.fromEntries(
    ABILITIES.map((ability) => {
      const proficient = profs.saves.includes(ability) || featureSaves.has(ability);
      const parts = [modPart(ability), ...(proficient ? [proficiencyPart] : [])];
      return [
        ability,
        {
          ...value(
            overridePath('saves', ability),
            `${ability} save`,
            sumParts([
              ...parts,
              ...modifierParts('saves'),
              ...itemBonuses.parts('saves'),
              ...attunedSaveParts,
            ]),
          ),
          proficient,
        },
      ];
    }),
  ) as Sheet['saves'];

  const expertise = new Set<string>(profs.expertise);
  const proficientSkills = new Set<string>(profs.skills);
  // Classes whose levels so far grant Expertise picks; base build expertise is credited to them.
  const expertiseClasses = build.classes
    .filter(({ classId, level }) => EXPERTISE_TOTALS[classId]?.some(([at]) => at <= level))
    .map(({ classId }) => registry.entries.get(classId)?.name ?? classId);
  const skills = Object.fromEntries(
    SKILLS.map((skill) => {
      const kind = expertise.has(skill)
        ? 'expertise'
        : proficientSkills.has(skill)
          ? 'proficient'
          : 'none';
      const parts = [
        modPart(SKILL_ABILITY[skill]),
        ...(kind === 'expertise'
          ? [
              {
                label: expertiseLabel(owned.granted, skill, expertiseClasses),
                value: proficiency * 2,
              },
            ]
          : []),
        ...(kind === 'proficient' ? [proficiencyPart] : []),
        ...modifierParts('checks'),
        ...itemBonuses.parts('checks'),
        ...(kind === 'none' ? unproficientCheckParts(SKILL_ABILITY[skill]) : []),
      ];
      return [
        skill,
        {
          ...value(
            overridePath('skills', skill),
            `${skill.replaceAll('-', ' ')} skill`,
            sumParts(parts),
          ),
          proficiency: kind,
        },
      ];
    }),
  ) as Sheet['skills'];

  const passive = (skill: Skill): Stat =>
    value(
      overridePath('passives', skill),
      `Passive ${skill}`,
      sumParts([{ label: 'Base', value: 10 }, ...skills[skill].parts]),
    );

  const suit = wornSuit(build, live, registry);
  const armor = arcaneArmor(build, live, registry);
  const infiltration = armor?.model === 'infiltrator';
  const stealthPenalty =
    suit?.def.armor?.stealthDisadvantage &&
    !(suit.def.armor.category === 'medium' && featureIds.has(MEDIUM_ARMOR_MASTER));
  const armorAttack = armor && armorWeapon(armor);
  // PHB 2014 p.173: any advantage plus any disadvantage is a normal roll, however many of each.
  const skillModes = Object.fromEntries(
    SKILLS.map((skill) => {
      const rolls = live.effects.map((effect) => effect.skillRolls?.[skill]);
      const advantage =
        rolls.includes('advantage') ||
        (skill === 'acrobatics' && songBonus > 0) ||
        (skill === 'stealth' && infiltration);
      const disadvantage =
        rolls.includes('disadvantage') || (skill === 'stealth' && !!stealthPenalty);
      return [
        skill,
        advantage === disadvantage ? 'normal' : advantage ? 'advantage' : 'disadvantage',
      ];
    }),
  ) as Sheet['skillModes'];

  const conditions = [
    ...new Set([...live.conditions, ...live.effects.flatMap((effect) => effect.conditions)]),
  ];

  const race = registry.get('race', build.subraceId ?? build.raceId);
  const hpBonusParts = modifierParts('hp');
  const hpParts = [
    ...build.hpEntries.map((entry) => ({
      label: `Level ${entry.level}`,
      value: levelHp(entry.value, mods.CON, entry.floor ?? campaign.hpLevelFloor),
    })),
    ...hpBonusParts,
  ];
  const fullHp =
    maxHp(
      build.hpEntries.map((entry) => entry.value),
      mods.CON,
      campaign.hpLevelFloor,
      build.hpEntries.map((entry) => entry.floor),
    ) + hpBonusParts.reduce((sum, part) => sum + part.value, 0);
  const hpTotal = hpParts.reduce((sum, part) => sum + part.value, 0);
  if (fullHp !== hpTotal) hpParts.push({ label: 'Minimum max HP 1', value: fullHp - hpTotal });
  const halvedHp = live.exhaustion >= 4 ? Math.max(1, Math.floor(fullHp / 2)) : fullHp;
  const maxHpStat: Stat = {
    value: halvedHp,
    parts:
      halvedHp === fullHp
        ? hpParts
        : [...hpParts, { label: 'Exhaustion (halved)', value: halvedHp - fullHp }],
    notes: [
      ...build.hpEntries.map((entry) => {
        const floor = entry.floor ?? campaign.hpLevelFloor;
        const beforeFloor = entry.value + mods.CON;
        const entryLabel =
          entry.method === 'rolled' ? 'roll' : entry.method === 'average' ? 'average' : 'maximum';
        const floorNote =
          floor === 'one'
            ? `minimum 1 per level → ${Math.max(1, beforeFloor)}`
            : 'no per-level minimum';
        return `Level ${entry.level} (${registry.get('class', entry.classId).name}): locked ${entryLabel} ${entry.value} + current CON (${mods.CON >= 0 ? '+' : ''}${mods.CON}) = ${beforeFloor}; ${floorNote}.`;
      }),
      ...(fullHp !== hpTotal ? [`Minimum maximum HP: max(1, ${hpTotal}) = ${fullHp}.`] : []),
      ...(live.exhaustion >= 4
        ? [`Exhaustion ${live.exhaustion}: max(1, floor(${fullHp} / 2)) = ${halvedHp}.`]
        : []),
    ],
  };

  const classDefs = build.classes.map((entry) => ({
    entry,
    def: registry.get('class', entry.classId),
    casting: entryCasting(registry, entry, registry.get('class', entry.classId)),
  }));

  const hitDice = classDefs
    .reduce<Sheet['hitDice']>((pool, { entry, def }) => {
      const row = pool.find((dice) => dice.die === def.hitDie);
      if (row) row.max += entry.level;
      else pool.push({ die: def.hitDie, max: entry.level });
      return pool;
    }, [])
    .map((pool) => ({
      ...pool,
      max: scalar(
        overridePath('hitDice', pool.die, 'max'),
        `${pool.die} Hit Dice maximum`,
        pool.max,
        { min: 0 },
      ),
    }));
  const slots = spellSlots(
    classDefs.flatMap(({ entry, casting }) =>
      casting ? [{ progression: casting.progression, level: entry.level }] : [],
    ),
  );
  slots.max = slots.max.map((max, slotLevel) =>
    slotLevel === 0
      ? max
      : scalar(
          overridePath('slots', 'max', slotLevel),
          `Level ${slotLevel} spell slots maximum`,
          max,
          { min: 0 },
        ),
  );
  // Flexible Casting slots last until a long rest and count like ordinary ones.
  if (live.createdSlots?.some((count) => count > 0)) {
    slots.created = [...live.createdSlots];
    slots.max = slots.max.map((max, slotLevel) => max + (live.createdSlots?.[slotLevel] ?? 0));
  }
  if (slots.pact)
    slots.pact = {
      count: scalar('/slots/pact/count', 'Pact slots maximum', slots.pact.count, { min: 0 }),
      level: scalar('/slots/pact/level', 'Pact slot level', slots.pact.level, { min: 1, max: 5 }),
    };
  const archery = features.some(({ def }) =>
    ['feature.fighter.fighting-style-archery', 'feature.ranger.fighting-style-archery'].includes(
      def.id,
    ),
  );
  const battleReady = features.some(
    ({ def }) => def.id === 'feature.artificer.battle-smith-battle-ready',
  );
  const infusedItems = wornInfusions(build, live, registry);
  const martialArts = features.find(({ def }) => def.id === MARTIAL_ARTS)?.die;
  const dedicated = featureIds.has(DEDICATED_WEAPON) ? live.dedicatedWeaponId : undefined;
  const usesMartialArts =
    martialArts &&
    !equipped.some(({ instanceId, def }) => {
      const isDedicated = instanceId === dedicated && canDedicateWeapon(def, profs.weapons);
      return def.armor || (def.weapon && !isMonkWeapon(def, isDedicated));
    });
  const weapons = armorAttack ? [...equipped, armorAttack] : equipped;
  const attacks = weapons.flatMap(({ instanceId, def }) => {
    if (!def.weapon) return [];
    const infusion = infusedItems.find((entry) => entry.instanceId === instanceId);
    const armorWeapon = instanceId === armorAttack?.instanceId;
    const useInt = armorWeapon || (battleReady && (magicalItem(def) || infusion !== undefined));
    const attack = weaponAttack(
      instanceId,
      def,
      profs,
      mods,
      proficiencyPart,
      useInt,
      usesMartialArts ? martialArts : undefined,
    );
    const own = itemBonuses.weapon(instanceId, def);
    const damageParts: Part[] = [...own.damage];
    if (own.attack.length > 0) attack.toHit = sumParts([...attack.toHit.parts, ...own.attack]);
    if (archery && attack.type === 'ranged') {
      attack.toHit = sumParts([
        ...attack.toHit.parts,
        { label: 'Archery (fighting style)', value: 2 },
      ]);
    }
    if (
      infusion &&
      ['enhanced-weapon', 'returning-weapon', 'repeating-shot', 'radiant-weapon'].includes(
        infusionKey(infusion.featureId),
      )
    ) {
      const key = infusionKey(infusion.featureId);
      const label = registry.get('feature', infusion.featureId).name;
      const bonus = infusionBonus(key, build);
      attack.toHit = sumParts([...attack.toHit.parts, { label, value: bonus }]);
      damageParts.push({ label, value: bonus });
      if (key === 'repeating-shot')
        attack.properties = attack.properties.filter((p) => p !== 'loading');
    }
    attack.toHit = value(
      overridePath('attacks', instanceId, 'toHit'),
      `${def.name} attack`,
      attack.toHit,
    );
    if (attack.type === 'melee' && victoryBonus > 0)
      damageParts.push({ label: 'Song of Victory', value: victoryBonus });
    if (attack.damage) {
      const bonus = attack.damage.bonus + sumParts(damageParts).value;
      attack.damage.bonus = scalar(
        overridePath('attacks', instanceId, 'damage', 'bonus'),
        `${def.name} damage bonus`,
        attack.damage.dice ? bonus : Math.max(0, bonus),
        !attack.damage.dice ? { min: 0 } : {},
      );
      if (damageParts.length > 0) attack.damageParts = damageParts;
    }
    const extra: NonNullable<WeaponAttack['extraDamage']> = features.flatMap(({ def: feature }) =>
      feature.meleeDamage && attack.type === 'melee'
        ? [{ ...feature.meleeDamage, source: feature.name }]
        : [],
    );
    for (const { def: feature, level: featureLevel } of features) {
      const strike = feature.weaponStrike;
      const dice = strike && byLevel(strike.dice, featureLevel);
      const type = strike?.type === 'weapon' ? attack.damage?.type : strike?.type;
      if (dice && type) extra.push({ dice, type, source: feature.name, oncePerTurn: true });
    }
    if (armorWeapon) {
      attack.useNote = infiltration
        ? 'On one hit each turn, you can add the extra lightning die.'
        : 'Use an empty gauntlet. A creature you hit has disadvantage attacking others until your next turn.';
      if (infiltration)
        extra.push({
          dice: '1d6',
          type: 'lightning',
          source: 'Lightning Launcher',
          oncePerTurn: true,
        });
    }
    if (extra.length > 0) attack.extraDamage = extra;
    const die = attack.damage?.dice?.match(/d\d+$/)?.[0];
    const crits = features.filter((feature) => feature.critDice && attack.type === 'melee');
    if (die && crits.length > 0)
      attack.critExtra = {
        dice: `${crits.reduce((sum, feature) => sum + feature.critDice!, 0)}${die}`,
        sources: crits.map(({ def: feature }) => feature.name),
      };
    // PHB 2014: heavy melee weapon (Great Weapon Master) or ranged weapon (Sharpshooter), proficient only.
    const power = features.find(({ def: feature }) =>
      feature.powerAttack === 'heavy-melee'
        ? attack.type === 'melee' && attack.properties.includes('heavy')
        : feature.powerAttack === 'ranged' && attack.type === 'ranged',
    );
    if (power && attack.proficient && attack.damage)
      attack.powerAttack = {
        source: power.def.name,
        toHit: attack.toHit.value - 5,
        damageBonus: attack.damage.bonus + 10,
      };
    return [attack];
  });

  const load = encumbrance({ campaign, build, live }, registry, abilities.STR.score.value);
  const result: Sheet = {
    values,
    level,
    proficiency,
    abilities,
    ...(songBonus > 0 ? { bladesong: { concentrationBonus: songBonus } } : {}),
    ...(armor ? { arcaneArmor: armor } : {}),
    stealthMode:
      infiltration === !!stealthPenalty ? 'normal' : infiltration ? 'advantage' : 'disadvantage',
    skillModes,
    ...(weaponCriticalAt === undefined ? {} : { weaponCriticalAt }),
    saves,
    skills,
    passives: {
      perception: passive('perception'),
      investigation: passive('investigation'),
      insight: passive('insight'),
    },
    // Initiative is a DEX check without proficiency (D51).
    initiative: value(
      '/initiative',
      'Initiative',
      sumParts([
        modPart('DEX'),
        ...modifierParts('initiative', 'checks'),
        ...itemBonuses.parts('checks'),
        ...unproficientCheckParts('DEX'),
      ]),
    ),
    ac: value(
      '/ac',
      'Armor class',
      armorClass(
        equipped,
        mods.DEX,
        [
          ...modifierParts('ac'),
          ...itemBonuses.ac(),
          ...dualWieldParts(features, equipped),
          ...wornInfusions(build, live, registry).flatMap((i) => {
            const key = infusionKey(i.featureId);
            return key === 'enhanced-defense' || key === 'repulsion-shield'
              ? [
                  {
                    label: registry.get('feature', i.featureId).name,
                    value: infusionBonus(key, build),
                  },
                ]
              : [];
          }),
        ],
        [...unarmoredDefenses(features, mods), ...itemBonuses.unarmored(mods.DEX)],
        featureIds,
      ),
      {
        min: 0,
      },
    ),
    speed: value(
      '/speed',
      'Speed',
      speed(
        race,
        equipped,
        abilities.STR.score.value,
        live.exhaustion,
        conditions,
        [
          ...gearSpeedParts(features, equipped),
          ...modifierParts('speed'),
          ...itemBonuses.parts('speed'),
          ...(infiltration ? [{ label: 'Infiltrator', value: 5 }] : []),
          ...wornInfusions(build, live, registry)
            .filter((i) => infusionKey(i.featureId) === 'arcane-propulsion-armor')
            .map(() => ({ label: 'Arcane Propulsion Armor', value: 5 })),
        ],
        load,
        live.combat?.economy.speedZero === true,
        armor?.instanceId,
        itemBonuses.minimumSpeed(),
      ),
      { min: 0 },
    ),
    darkvision: scalar(
      '/darkvision',
      'Darkvision',
      Math.max(race.darkvision ?? 0, owned.darkvision),
      { min: 0 },
    ),
    maxHp: value('/maxHp', 'Maximum HP', maxHpStat, { min: 1 }),
    hitDice,
    spellcasting: classDefs.flatMap(({ entry, def, casting }) => {
      if (!casting) return [];
      const { ability, cantripsKnown, spellsKnown } = casting;
      const known = (table: readonly number[] | undefined) => table?.[entry.level - 1];
      const stats: SpellcastingStats = {
        classId: entry.classId,
        ability,
        saveDc: value(
          overridePath('spellcasting', entry.classId, 'saveDc'),
          `${def.name} spell save DC`,
          sumParts([
            { label: 'Base', value: 8 },
            proficiencyPart,
            modPart(ability),
            ...itemBonuses.spell('spellDc', entry.classId),
          ]),
        ),
        attack: value(
          overridePath('spellcasting', entry.classId, 'attack'),
          `${def.name} spell attack`,
          sumParts([
            proficiencyPart,
            modPart(ability),
            ...itemBonuses.spell('spellAttack', entry.classId),
            ...wornInfusions(build, live, registry)
              .filter((i) => infusionKey(i.featureId) === 'enhanced-arcane-focus')
              .map((i) => ({
                label: 'Enhanced Arcane Focus',
                value: infusionBonus(infusionKey(i.featureId), build),
              })),
          ]),
        ),
      };
      const cantrips = known(cantripsKnown);
      const spells = known(spellsKnown);
      if (cantrips !== undefined)
        stats.cantripsKnown = scalar(
          overridePath('spellcasting', entry.classId, 'cantripsKnown'),
          `${def.name} cantrips known limit`,
          cantrips,
          { min: 0 },
        );
      if (spells !== undefined)
        stats.spellsKnown = scalar(
          overridePath('spellcasting', entry.classId, 'spellsKnown'),
          `${def.name} spells known limit`,
          spells,
          { min: 0 },
        );
      const ownSlots = spellSlots([{ progression: casting.progression, level: entry.level }]);
      const maximum = Math.max(
        0,
        ownSlots.pact?.level ?? ownSlots.max.findLastIndex((max) => max > 0),
      );
      stats.maxSpellLevel = scalar(
        overridePath('spellcasting', entry.classId, 'maxSpellLevel'),
        `${def.name} maximum spell level`,
        maximum,
        { min: 0, max: 9 },
      );
      if (isPreparedCaster2014(entry.classId))
        stats.preparedLimit = scalar(
          overridePath('spellcasting', entry.classId, 'preparedLimit'),
          `${def.name} prepared spells limit`,
          stats.maxSpellLevel === 0
            ? 0
            : Math.max(1, preparedLevelPart(entry.classId, entry.level) + mods[ability]),
          { min: 0 },
        );
      return [stats];
    }),
    slots,
    features,
    proficiencies: profs,
    grantedProficiencies: owned.granted,
    attacks,
    attackAction: attackAction(features),
    attunementLimit: Math.max(
      ATTUNEMENT_LIMIT,
      ...features.map(({ def }) => def.attunementSlots ?? 0),
    ),
    ...withBreath(breathWeapon(features, mods, proficiency)),
    conditions,
    encumbrance: load,
    carryingCapacity: scalar(
      '/carryingCapacity',
      'Carrying capacity',
      abilities.STR.score.value * CARRY_PER_STR,
      { min: 0 },
    ),
    ...(campaign.leveling === 'xp' && actualLevel < 20
      ? {
          nextLevelXp: scalar('/nextLevelXp', 'Next level XP', xpForLevel(actualLevel + 1), {
            min: 0,
          }),
        }
      : {}),
  };
  if (
    race.darkvision === undefined &&
    owned.darkvision === 0 &&
    result.darkvision === 0 &&
    !values['/darkvision']?.stat.override
  )
    delete result.darkvision;
  return result;
}

const withBreath = (breath: BreathWeapon | undefined) => (breath ? { breathWeapon: breath } : {});

/**
 * Names where an expertise comes from, so a breakdown can be traced. A feature grant names the
 * feature; a base build pick names the classes that grant Expertise, or says no class does.
 */
export function expertiseLabel(
  granted: readonly GrantedProficiency[],
  skill: string,
  expertiseClasses: readonly string[],
): string {
  const sources = [
    ...new Set(
      granted
        .filter((row) => row.kind === 'expertise' && row.value === skill)
        .map((row) => row.source),
    ),
  ];
  if (sources.length) return `Expertise · ${sources.join(', ')}`;
  return expertiseClasses.length
    ? `Expertise · ${expertiseClasses.join(', ')}`
    : 'Expertise · entered by hand, no class grants it';
}

/** Label for an ability bonus source: the entry name when the source is a reference id. */
function sourceLabel(source: string, registry: Registry): string {
  return registry.entries.get(source)?.name ?? source;
}

type Equipped = EquippedItem[];

/**
 * PHB 2014 unarmored AC formulas: Barbarian adds CON (a shield is fine), Monk adds WIS (no
 * shield), Draconic Resilience is 13 + DEX. They never stack; the best allowed one applies.
 */
const UNARMORED_DEFENSES: Record<
  string,
  { shield: boolean } & ({ ability: Ability } | { label: string; base: number })
> = {
  'feature.barbarian.unarmored-defense': { ability: 'CON', shield: true },
  'feature.monk.unarmored-defense': { ability: 'WIS', shield: false },
  'feature.sorcerer.draconic-resilience': { label: 'Draconic Resilience', base: 13, shield: true },
};

/** PHB 2014 class speed bonuses that depend on gear: Fast Movement and Unarmored Movement. */
const GEAR_SPEED_BONUSES: Record<string, (gear: { body?: ItemDef; shield?: ItemDef }) => boolean> =
  {
    'feature.barbarian.fast-movement': ({ body }) => body?.armor?.category !== 'heavy',
    'feature.monk.unarmored-movement': ({ body, shield }) => !body && !shield,
  };

/** Features that give saving throw proficiency. Iron Mind's INT/CHA swap (already WIS proficient) stays manual. */
const FEATURE_SAVE_PROFICIENCIES: Record<string, readonly Ability[]> = {
  'feature.monk.diamond-soul': ABILITIES,
  'feature.rogue.slippery-mind': ['WIS'],
  'feature.ranger.gloom-stalker-iron-mind': ['WIS'],
};

/** Fighting Style: Defense, +1 AC while wearing armor. */
const DEFENSE_STYLES = [
  'feature.fighter.fighting-style-defense',
  'feature.paladin.fighting-style-defense',
  'feature.ranger.fighting-style-defense',
];
const MEDIUM_ARMOR_MASTER = 'feature.feat.medium-armor-master';

interface UnarmoredDefense {
  shield: boolean;
  parts: Part[];
}

function unarmoredDefenses(
  features: readonly { def: { id: string } }[],
  mods: Record<Ability, number>,
): UnarmoredDefense[] {
  return features.flatMap(({ def }) => {
    const rule = UNARMORED_DEFENSES[def.id];
    if (!rule) return [];
    const parts: Part[] =
      'ability' in rule
        ? [
            { label: 'Unarmored', value: 10 },
            { label: 'DEX', value: mods.DEX },
            { label: `Unarmored Defense (${rule.ability})`, value: mods[rule.ability] },
          ]
        : [
            { label: rule.label, value: rule.base },
            { label: 'DEX', value: mods.DEX },
          ];
    return [{ shield: rule.shield, parts }];
  });
}

/** Dual Wielder's +1 AC needs a separate melee weapon in each hand, so no shield. */
function dualWieldParts(features: readonly CharacterFeature[], equipped: Equipped): Part[] {
  const melee = equipped.filter(({ def }) => def.weapon?.type === 'melee').length;
  const shield = equipped.some(({ def }) => def.armor?.category === 'shield');
  if (melee < 2 || shield) return [];
  return features
    .filter(({ def }) => def.dualWieldAc)
    .map(({ def }) => ({ label: def.name, value: 1 }));
}

function wornArmor(equipped: Equipped) {
  const { body, shield } = wornArmorItems(equipped);
  return { body: body?.def, shield: shield?.def };
}

/** PHB 2014: armor base + DEX (light full, medium max +2, heavy none); 10 + DEX unarmored; a shield adds its bonus. */
function armorClass(
  equipped: Equipped,
  dexMod: number,
  extra: Part[],
  unarmored: UnarmoredDefense[] = [],
  featureIds: ReadonlySet<string> = new Set(),
): Stat {
  const { body, shield } = wornArmor(equipped);
  let parts: Part[] = [];
  if (body?.armor) {
    parts.push({ label: body.name, value: body.armor.baseAc });
    const { category } = body.armor;
    const mediumCap = featureIds.has(MEDIUM_ARMOR_MASTER) ? 3 : 2;
    const dex =
      category === 'heavy' ? 0 : category === 'medium' ? Math.min(dexMod, mediumCap) : dexMod;
    if (category !== 'heavy') parts.push({ label: 'DEX', value: dex });
    if (DEFENSE_STYLES.some((id) => featureIds.has(id)))
      parts.push({ label: 'Defense (fighting style)', value: 1 });
  } else {
    parts = [
      { label: 'Unarmored', value: 10 },
      { label: 'DEX', value: dexMod },
    ];
    // The best allowed formula wins; a Monk with a shield gets no Unarmored Defense.
    for (const rule of unarmored) {
      if (shield && !rule.shield) continue;
      if (sumParts(rule.parts).value > sumParts(parts).value) parts = rule.parts;
    }
  }
  if (shield?.armor) parts.push({ label: shield.name, value: shield.armor.baseAc });
  return sumParts([...parts, ...extra]);
}

/** Class speed bonuses whose gear condition holds (feature `bonus` is the value at its level). */
/** Extra Attack does not stack: the highest count wins (fighter 3 at 11, 4 at 20). */
function attackAction(features: readonly CharacterFeature[]): Sheet['attackAction'] {
  const count = Math.max(1, ...features.map((feature) => feature.attacks ?? 1));
  const sources = features
    .filter((feature) => feature.attacks === count)
    .map((feature) => feature.def.name);
  return { count, sources: count > 1 ? [...new Set(sources)] : [] };
}

function gearSpeedParts(features: readonly CharacterFeature[], equipped: Equipped): Part[] {
  const gear = wornArmor(equipped);
  return features.flatMap(({ def, bonus }) => {
    const allowed = GEAR_SPEED_BONUSES[def.id];
    return allowed && bonus && allowed(gear) ? [{ label: def.name, value: bonus }] : [];
  });
}

function speed(
  race: RaceDef,
  equipped: Equipped,
  strScore: number,
  exhaustion: number,
  conditions: Condition[],
  extra: Part[],
  load: Encumbrance,
  stationary: boolean,
  arcaneArmorId?: string,
  minimum?: Part,
): Stat {
  const parts: Part[] = [{ label: race.name, value: race.speed }];
  if (minimum && race.speed < minimum.value)
    parts.push({ label: minimum.label, value: minimum.value - race.speed });
  parts.push(...extra);
  const heavy = equipped.find(
    ({ instanceId, def }) => instanceId !== arcaneArmorId && def.armor?.category === 'heavy',
  )?.def;
  // 2014 Dwarf Speed ignores heavy armor's STR penalty, including inherited subraces.
  // https://www.dndbeyond.com/sources/dnd/basic-rules-2014/races#DwarfTraits
  const dwarf = race.id === 'race.dwarf' || race.subraceOf === 'race.dwarf';
  if (
    load.mode !== 'variant' &&
    !minimum &&
    !dwarf &&
    heavy?.armor?.strMin &&
    strScore < heavy.armor.strMin
  ) {
    parts.push({
      label: `${heavy.name} (STR ${heavy.armor.strMin})`,
      value: -HEAVY_ARMOR_SPEED_PENALTY,
    });
  }
  if (load.speedPenalty > 0 && !minimum)
    parts.push({
      label: load.level === 'heavy' ? 'Heavily encumbered' : 'Encumbered',
      value: -load.speedPenalty,
    });
  const beforeFloor = sumParts(parts).value;
  if (beforeFloor < 0) parts.push({ label: 'Minimum speed', value: -beforeFloor });
  const current = () => Math.max(0, sumParts(parts).value);
  const stopped = stationary
    ? 'Steady Aim'
    : conditions.find((condition) => SPEED_ZERO_CONDITIONS.includes(condition));
  if (stopped || exhaustion >= 5) {
    parts.push({ label: stopped ?? 'Exhaustion', value: -current() });
  } else if (exhaustion >= 2) {
    parts.push({ label: 'Exhaustion (halved)', value: -Math.ceil(current() / 2) });
  }
  return { value: current(), parts };
}

/** Finesse uses the better of STR and DEX; other ranged weapons use DEX; other melee weapons STR. */
function weaponAttack(
  instanceId: string,
  def: ItemDef,
  profs: Proficiencies,
  mods: Record<Ability, number>,
  proficiencyPart: Part,
  useInt: boolean,
  martialArts?: string,
): WeaponAttack {
  const weapon = def.weapon!;
  const normalAbility: Ability =
    (martialArts && weapon.type === 'melee') || weapon.properties.includes('finesse')
      ? mods.DEX > mods.STR
        ? 'DEX'
        : 'STR'
      : weapon.type === 'ranged'
        ? 'DEX'
        : 'STR';
  const ability = useInt && mods.INT > mods[normalAbility] ? 'INT' : normalAbility;
  const proficient = weaponProficient(def, profs.weapons);
  const abilityPart = { label: ability, value: mods[ability] };
  const attack: WeaponAttack = {
    instanceId,
    itemId: def.id,
    name: def.name,
    type: weapon.type,
    ability,
    proficient,
    toHit: sumParts(proficient ? [abilityPart, proficiencyPart] : [abilityPart]),
    properties: weapon.properties,
  };
  if (weapon.damage !== undefined && weapon.damageType) {
    const damage = martialArts ? monkWeaponDamage(weapon.damage, martialArts) : weapon.damage;
    attack.damage =
      typeof damage === 'number'
        ? { bonus: Math.max(0, damage + mods[ability]), type: weapon.damageType }
        : { dice: damage, bonus: mods[ability], type: weapon.damageType };
  }
  if (weapon.versatile) attack.versatile = weapon.versatile;
  if (weapon.range) attack.range = weapon.range;
  return attack;
}
