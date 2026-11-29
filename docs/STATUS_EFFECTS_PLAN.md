# M51 — Conditions and effects

Requested 2026-11-29. The Compendium has no page for conditions or other effects, so players cannot look up what Poisoned does or how to end it. Spell text names conditions ("the target is restrained") but nothing links to them.

## Goal

- A **Conditions** tab in the Compendium lists harmful and helpful effects. Each page says what the effect does, how it ends, and which spells remove it or cause it.
- Wherever rules text names an effect, the name is underlined and opens that page: spell cards (Spells, Combat, Compendium), monster stat blocks, and the Compendium's rules text and summaries.
- 2014 rules only. Condition rules text is SRD; everything else is in our own words.

## What exists today

- `data/srd/conditions.json`: the 15 SRD conditions with `fullText`, loaded as `registry.conditions` (`ConditionDefSchema` in `src/engine/schema/refs.ts`).
- `CONDITIONS` and `MAX_EXHAUSTION` in `src/engine/rules2014.ts`; condition roll rules in `src/engine/calc/conditions.ts`.
- Reference search shows condition text. Home has a Conditions section; Effects on me lives in `src/ui/effects/`.
- Spell text: `spellLines()` in `src/ui/spells/spellbook-model.ts` feeds `SpellCard` (`src/ui/components/cards.tsx`), which prints plain `<p>` lines. Compendium uses `CompendiumDetail` with the `Markdown` component (`src/ui/components/Markdown.tsx`, parser `src/ui/markdown.ts`). Monster sections print plain text in `MonsterDetail`.
- About 120 of 480 spells name a condition; 29 of those are summary-only (non-SRD).

## Data

New own-words file `data/content/statuses.json`, one entry per effect:

```ts
StatusDef = {
  kind: 'status';
  id: `status.${slug}`;
  name: string;
  tone: 'harmful' | 'helpful' | 'mixed';
  group: 'condition' | 'combat' | 'spell' | 'class';
  /** The 15 conditions only: rules text comes from this SRD entry. */
  conditionId?: `condition.${string}`;
  /** Non-conditions: own-words effect, same word limit as other summaries. */
  summary?: { effect: string };
  /** Own words: how it ends or how to get rid of it. 1–4 short lines. */
  ends: string[];
  /** Spells that end or prevent it. */
  removedBy?: string[];
  /** Spells or features that grant it when the text does not name it (Bless gives Blessed). */
  causedBy?: string[];
  /** Words that link in rules text, lower case. Omit for no text links. */
  terms?: string[];
  ruleset: '5e-2014'; source: 'PHB'; srd: false;
}
```

Rules for the data:

- Every condition in `CONDITIONS` has exactly one status with its `conditionId`.
- Every `removedBy` and `causedBy` id exists in the registry. If a spell is missing, leave it out; do not add spells here.
- Terms are unique across statuses, matched whole-word and case-insensitive, longest first.
- No 2024 wording or rules (no "Heroic Inspiration", no 2024 exhaustion, no 2024 grapple or hide rules).

## Effect list and facts

Write each entry in our own words from these facts. Spell ids in brackets are suggestions; keep only ids that exist.

### Conditions (group `condition`, rules text from SRD)

| Status | Tone | Terms | How it ends | Removed or prevented by |
|---|---|---|---|---|
| Blinded | harmful | blinded | When its cause ends; often a save at the end of each turn | Lesser Restoration, Heal |
| Charmed | harmful | charmed | When its cause ends; harming the target often ends it early | Greater Restoration; Calm Emotions suppresses it; Protection from Evil and Good (some creature types) |
| Deafened | harmful | deafened | When its cause ends | Lesser Restoration, Heal |
| Exhaustion | harmful | exhaustion, exhausted | One level is removed by a long rest with food and water; levels stack to six | Greater Restoration removes one level |
| Frightened | harmful | frightened | When its cause ends; many effects allow a save at the end of each turn, some only when the source is out of sight | Calm Emotions suppresses it; Heroism grants immunity; Protection from Evil and Good (some creature types) |
| Grappled | harmful | grappled | Use an action: Strength (Athletics) or Dexterity (Acrobatics) against the grappler's Strength (Athletics). Also ends if the grappler is incapacitated or an effect moves you out of reach | Freedom of Movement, Misty Step and other teleports |
| Incapacitated | harmful | incapacitated | When its cause ends | — |
| Invisible | helpful | invisible | Depends on the source; Invisibility ends when you attack or cast a spell | Countered by See Invisibility, Faerie Fire, True Seeing |
| Paralyzed | harmful | paralyzed | When its cause ends; Hold Person and similar allow a save at the end of each turn | Lesser Restoration, Freedom of Movement |
| Petrified | harmful | petrified | Only magic ends it | Greater Restoration |
| Poisoned | harmful | poisoned | When its cause ends or its duration runs out | Lesser Restoration, Protection from Poison |
| Prone | harmful | prone | Stand up using half your movement; you cannot stand with 0 speed | — |
| Restrained | harmful | restrained | Depends on the source, often an action to escape with a Strength check against a DC | Freedom of Movement |
| Stunned | harmful | stunned | When its cause ends; often a save at the end of each turn | — |
| Unconscious | harmful | unconscious | Healing wakes a creature at 0 hit points; magical sleep ends on damage or when someone uses an action to wake it | Healing spells (at 0 hit points) |

### Combat states (group `combat`)

| Status | Tone | Terms | Effect | How it ends |
|---|---|---|---|---|
| Concentrating | mixed | concentration | Keeps one spell going; only one at a time | Casting another concentration spell, being incapacitated or killed, or failing a Constitution save after damage (DC 10 or half the damage, whichever is higher) |
| Dodging | helpful | — | Attacks against you have disadvantage if you can see the attacker; advantage on Dexterity saves | Start of your next turn, or when incapacitated or your speed drops to 0 |
| Hidden | helpful | — | Unseen: attacks against you have disadvantage, your attacks have advantage | When you make noise, attack, or are found by a Wisdom (Perception) check against your Stealth |
| Surprised | harmful | surprised | Cannot move or act on your first turn, no reactions until that turn ends | End of your first turn in the combat |
| Dying | harmful | — | At 0 hit points: death saving throws each turn, DC 10; three successes stabilize, three failures kill; a 20 regains 1 hit point, a 1 counts as two failures; damage counts as a failure (two on a critical) | Any healing; becoming stable |
| Stable | mixed | stable | At 0 hit points but no more death saves | Regains 1 hit point after 1d4 hours, or any healing. Damage starts death saves again |
| Temporary hit points | helpful | temporary hit points | A buffer lost before real hit points; they do not stack, keep the higher | Lost to damage or at the end of the source's duration; a long rest also clears them |
| Cover | helpful | half cover, three-quarters cover, total cover | Half +2 AC and Dexterity saves, three-quarters +5, total cannot be targeted directly | Moving out of cover |
| Inspiration | helpful | — | The DM awards it; spend it for advantage on one attack, save or check; you can hold only one and may give it to another player | Spending it |

### Spell and class effects (groups `spell` and `class`, linked by `causedBy`)

| Status | Tone | Caused by | Effect | How it ends |
|---|---|---|---|---|
| Raging | helpful | Barbarian Rage feature | Bonus damage on Strength melee attacks, resistance to bludgeoning, piercing and slashing, advantage on Strength checks and saves; no spellcasting | After 1 minute, when knocked unconscious, or if your turn ends without attacking or taking damage |
| Blessed | helpful | [spell.bless] | Add 1d4 to attack rolls and saves | Concentration ends or 1 minute passes |
| Baned | harmful | [spell.bane] | Subtract 1d4 from attack rolls and saves | Concentration ends or 1 minute passes |
| Hasted | helpful | [spell.haste] | Double speed, +2 AC, advantage on Dexterity saves, one extra limited action each turn | Concentration ends; then Lethargic |
| Lethargic | harmful | [spell.haste] | Cannot move or act until after your next turn | After your next turn |
| Slowed | harmful | [spell.slow] | Half speed, −2 AC and Dexterity saves, no reactions, limited actions | Save at the end of each turn; concentration ends |
| Heroism | helpful | [spell.heroism] | Immune to frightened; temporary hit points each turn | Concentration ends |
| Shield of Faith | helpful | [spell.shield-of-faith] | +2 AC | Concentration ends or 10 minutes pass |
| Blurred | helpful | [spell.blur] | Attacks against you have disadvantage unless the attacker sees through illusions | Concentration ends |
| Sanctuary | helpful | [spell.sanctuary] | Attackers must make a Wisdom save or pick another target | You attack or cast a spell that affects an enemy |
| Protection from Evil and Good | helpful | [spell.protection-from-evil-and-good] | Some creature types have disadvantage to attack you and cannot charm, frighten or possess you | Concentration ends |
| Flying | helpful | [spell.fly] | Flying speed | The spell ends; falling if still in the air |
| Enlarged | helpful | [spell.enlargereduce] | One size larger, advantage on Strength checks and saves, +1d4 weapon damage | Concentration ends |
| Reduced | harmful | [spell.enlargereduce] | One size smaller, disadvantage on Strength checks and saves, −1d4 weapon damage | Concentration ends |
| Hexed | harmful | [Hex] | The caster deals extra 1d6 necrotic on hits; disadvantage on checks with one chosen ability | Concentration ends; Remove Curse ends it |
| Marked | harmful | [Hunter's Mark] | The caster deals extra 1d6 on weapon hits and tracks the target easily | Concentration ends |
| Outlined | harmful | [spell.faerie-fire] | Attacks against you have advantage; you cannot benefit from being invisible | Concentration ends |
| Cursed | harmful | [spell.bestow-curse] | Depends on the curse chosen | Remove Curse, Greater Restoration; the spell's duration |
| Diseased | harmful | [spell.contagion] | Depends on the disease | Lesser Restoration, Heal, Greater Restoration (some) |

## Text links

- Pure helper `src/ui/compendium/status-links.ts`: build one matcher from all `terms`; `linkStatuses(text, seen)` returns text segments and `{ text, statusId }` segments.
- Link only the **first** mention of each status in one card or page (`seen` is shared across its lines), so text does not turn into a wall of underlines.
- Never link a status inside its own page.
- `StatusText` renders segments; `StatusLink` is a button styled as underlined text (token classes only), at least 24 px tall for touch, named by its text.
- `Markdown` gets an optional `renderText` prop so Compendium rules text can link.
- `StatusLinkContext` gives `openStatus(id)`. The default provider shows the status page in a `Sheet` with an "Open in Compendium" link. The Compendium screen overrides it to open the entry in place, like granted spells today.

## Tasks

| Task | Deliverable | Check before closing |
|---|---|---|
| T1 — Data | `StatusDefSchema`, `data/content/statuses.json`, registry and catalog kind `conditions` | Schema test: every condition covered, every referenced id exists, terms unique, summaries within the word limit |
| T2 — Compendium tab | Conditions tab with tone chips (All, Harmful, Helpful) and groups; detail page: what it does (SRD text or summary), How it ends, Removed by, Caused by (explicit plus spells whose text links it, first 12 then "Show all"); Find entry with synonyms (status, debuff, buff, poisoned, prone) | Opens at 375 px and 1440 px; filters survive Back |
| T3 — Links in text | Matcher, `StatusText`, `Markdown` `renderText`, context and sheet; used by `SpellCard`, `CompendiumDetail` summaries and rules text, and `MonsterDetail` sections and condition immunities | Unit tests for matching (word edges, first mention, longest term first); e2e: tap "restrained" in a spell, read Restrained, close, back on the spell |
| T4 — Character links | Home Conditions and Effects on me names open the same page | No change to engine state; links only |
| T5 — Gate | Tests, typecheck, lint, both widths, themes, at most 10 QA items | Docs updated per AGENTS.md |

## Boundaries

- Read-only. No engine changes; applying or ending a condition stays where it is today.
- No 2024 rules. If a fact's edition is unclear, add an open question in DECISIONS.md.
- Spell text is not rewritten; links wrap existing words only.
