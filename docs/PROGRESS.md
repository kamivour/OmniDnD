# OmniDnD — Progress

**Current milestone:** none open. M62 Item bonuses is built and waits for manual checks. M60 Party assets and M61 Campaign day are built; only their live checks on a throwaway Supabase project remain. M50 still has 289 monster findings for a page review (Q53).
**Next up:** Manual QA for M46, M59, M60 and M61. DM tools (M52–M55) wait for the user's go-ahead. Live party checks (M43, M47, M57, M58, M60, M61) need a disposable Supabase project.

Status: `todo` · `doing` · `done` · `blocked`

Build for multiple campaigns and characters, including friends' future characters. The Fool remains the acceptance fixture.

## Goals

| ID | Goal | Measured by |
|---|---|---|
| G1 | Run a full session with The Fool without paper | User plays one session on it |
| G2 | Common combat actions in ≤ 2 taps on mobile | Cast, attack, damage, heal, end turn |
| G3 | Zero desync between screens | Acceptance scenario checks every step |
| G4 | Every change can be undone | Scenario steps 13–14 |
| G5 | Works offline, survives refresh | PWA test, reload checks |
| G6 | Correct 2014 rules for everything implemented | Engine unit tests |

## Milestones

| ID | Milestone | Phase | Status | Exit criteria |
|---|---|---|---|---|
| M0 | Project setup | 1 | done | App runs, tests run, tokens in place |
| M1 | Key frames (static) | 1 | done | User signs off hub, Dashboard, Spellbook, Combat look |
| M2 | Rules engine core (headless) | 1 | done | Scenario passes as Vitest test |
| M3 | Shell, HUD, persistence | 1 | done | Nav works on all breakpoints, data survives reload |
| M4 | Spellbook (live) | 1 | done | Cast/adjust slots synced with HUD |
| M5 | Combat (live) | 1 | done | Scenario steps 1–8 work in UI |
| M6 | Rest + Dashboard (live) | 1 | done | Scenario steps 9–14 work in UI |
| M7 | Character Sheet + Exploration + level-up | 1 | done | All computed values match TEST_CHARACTER §4 |
| M8 | Phase 1 hardening | 1 | done | Definition of done (SPEC §8) met |
| M9 | Inventory + Features screen | 2 | done | General inventory and feature controls sync across screens; custom items export; changes survive reload and Undo |
| MA | Accounts + cloud sync | 2 | done | Optional login keeps each person's campaigns and characters; guest mode and offline use unchanged |
| M10 | Effects editor + Conditions | 2 | done | Effects on you can be added, edited and end on their own; conditions show their consequences |
| M11 | Campaign Setup: sources + optional rules | 2 | done | Each campaign picks its books and optional rules; changes never delete character choices |
| M12 | Journal + Companions | 2 | done | Journal entries and companions save, show on every screen, survive reload and Undo |
| M13 | Searchable Reference | 2 | done | Any bundled rule can be found by name; quick tables work offline |
| M14 | Full level-up wizard + more classes + multiclass | 3 | done | Every SRD class reaches level 20 through the wizard; multiclassing and feats follow campaign toggles |
| M15 | Ally/enemy tracker | 3 | done | A whole fight can be tracked: order, HP and conditions for allies and enemies, all undoable |
| M16 | Dice roller, themes, more books | 4 | done | Optional dice roller, Parchment theme, backups, Xanathar's and Tasha's packs; rules review done with the user |
| M17 | Newbie-friendly character creation | 5 | done | Step-by-step or one-page creation with own-words guidance and suggestions for every class, race and background |
| M18 | Print and PDF sheet | 5 | done | Any character prints to paper or PDF from the browser, offline |
| M19 | Physical checks and spell components | 6 | done | Jump, carry, breath and travel numbers come from the engine with breakdowns; casting says when a focus covers the material |
| M20 | Tools directory | 6 | done | Outside tools grouped by what you want to do, in our own words, with working links |
| M21 | Find and Related links | 6 | done | One search box reaches any screen, rule, tool or character item in two steps or fewer |
| M22 | Accounts, finished | 8 | done | Automatic sync, password reset, display name; see [PLAN.md](PLAN.md) |
| M23 | Tutorial | 5 | done | First visit on each device: guide with Skip and Replay; see [PLAN.md](PLAN.md) |
| M24 | Roles and shared campaigns | 7 | done | DM or player role; party sees every character live, each player changes only their own; see [PLAN.md](PLAN.md) |
| M25 | DM party overview | 7 | done | Read-only overview of the whole party for the DM; see [PLAN.md](PLAN.md) |
| M26 | Friend-testing fixes | 5 | done | New players on a phone create a character without confusion and find sign-up; see [PLAN.md](PLAN.md) |

| M27 | PHB races and Beast Master | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M28 | PHB martial subclasses | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M29 | PHB caster subclasses | 18 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M30 | PHB non-SRD spells | 39 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M31 | Tasha's options | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M32 | Tasha's spells | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M33 | Tasha's subclasses, part 1 | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M34 | Tasha's subclasses, part 2 | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M35 | Xanathar's options | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M36 | Xanathar's spells | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M37 | Xanathar's subclasses, part 1 | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M38 | Xanathar's subclasses, part 2 | 9 | done | Content in own words, filtered by book; see [PLAN.md](PLAN.md) |
| M39 | Themes | 10 | done | Midnight, glass, water and D&D place themes with title effects; see [PLAN.md](PLAN.md) |
| M40 | Campaign sharing and join requests | 7 | done | Share links, approve requests with existing characters, and view party characters without editing them |
| M41 | Artificer equipment infusions | 3 | done | Equipment infusions, known choices and Artificer availability work; owner confirmed the reported disappearance is resolved |
| M43 | Friend-testing fixes: accounts, profiles and joining | 10 | doing | Signup works, names are unique, profile with avatar, clear sync choices, explicit copy or move into shared campaigns, one DM seat; see [PLAN.md](PLAN.md) |
| M44 | Phone navigation and screen cleanup | 7 | done | Sheet in the phone bar, grouped More menu, hidden Game Clock, no empty Details button, compact spell filters, weightless magic containers; see [PLAN.md](PLAN.md) |
| M42 | Recognizable icons and creation cards | 10 | done | Class, subclass, race and background use selection cards. Portraits, draft choices and campaign filters are preserved. |
| M45 | Compendium | 5 | done | Browse and read spells, classes, subclasses, races, backgrounds and feats to plan characters; see [PLAN.md](PLAN.md) |
| M46 | Combat around "I got hit" | 6 | done | Log a hit with damage types; the app applies resistances and suggests saves and effects to confirm; design review first; see [PLAN.md](PLAN.md) |
| M47 | Party character viewer | 5 | done | Inspect slots, gear, spells, features and companions in a compact read-only layout. Live account check pending. |
| M48 | Verify character | 1 | done | Review saved stats, choices, spells and tracked resources on the Sheet. |
| M49 | Character viewing links | 1 | done | Share an owned character from its Sheet or the Bench. Live migration pending. |
| M50 | Monsters in the Compendium | 6 | done | Every stat block and its lore from four monster books, from a private pack each device imports; see [MONSTERS_PLAN.md](MONSTERS_PLAN.md) |
| M51 | Conditions and effects | 5 | done | Look up any condition or effect in the Compendium, including how it ends; effect names in spell and monster text open that page; see [STATUS_EFFECTS_PLAN.md](STATUS_EFFECTS_PLAN.md) |
| M52 | DM cockpit | 8 | todo | Later, after the user's go-ahead; see [PLAN.md](PLAN.md) and [DM_RESEARCH.md](DM_RESEARCH.md) |
| M53 | Ambient mixer | 8 | todo | Later, after the user's go-ahead |
| M54 | Scene board and TV view | 8 | todo | Later, after the user's go-ahead |
| M55 | Phones join the map | 8 | todo | Later, after the user's go-ahead |
| M56 | Backstory, Wishlist and Inspiration count | 5 | done | Optional Story step in creation, Backstory screen linked from the Sheet, Wishlist side notes, Inspiration count as a campaign house rule; see [PLAN.md](PLAN.md) |
| M57 | DM edits party characters | 7 | doing | DM and co-DMs change party characters; every change is recorded and nobody can edit the record; see [PLAN.md](PLAN.md) |
| M58 | Undo requests for DM changes | 7 | doing | Players ask to undo a DM change with a reason; the DM accepts or rejects; see [PLAN.md](PLAN.md) |
| M59 | Guild dues and other upkeep | 5 | done | Recurring costs on the game clock with Pay or Skip; Guild Membership suggests 5 gp a month; see [PLAN.md](PLAN.md) |
| M60 | Party assets | 8 | doing | Shared vehicles with HP, treasury and loot on the Party screen, synced as append-only events; design review first; see [PLAN.md](PLAN.md) |
| M61 | Campaign day | 8 | doing | Days only, one shared day per campaign set by the DM, player suggestions, and an Undo that restores effects and charges; see [PLAN.md](PLAN.md) |
| M62 | Item bonuses | 7 | done | Equipped and attuned gear changes the sheet, magic weapons and armor get a base, custom items get bonuses; see [PLAN.md](PLAN.md) |
| Side | Bloom Day and Bloom Night themes | 7 | todo | Later, side task: pastel garden themes with outlined buttons, swirl background and a desktop flower frame; see [BLOOM_THEMES_PLAN.md](BLOOM_THEMES_PLAN.md) |

All remaining milestones are planned below. Still build one milestone at a time; later screens stay placeholders until their milestone starts.

## Checklists

### M0 — Project setup
- [x] Vite + React + TypeScript (strict) + Tailwind
- [x] Zustand, Immer, Dexie, zod, React Router, Radix primitives, Floating UI, Lucide
- [x] Vitest + Playwright configured; `npm test`, `npm run e2e`, `npm run typecheck` work
- [x] ESLint + Prettier
- [x] `src/theme/tokens.css` with DESIGN.md §2 tokens; Tailwind reads them
- [x] Inter + Cinzel self-hosted
- [x] Folder layout per DATA.md §8
- [x] Fill in commands in AGENTS.md

### M1 — Key frames (static, fixture data)
- [x] Core components: `PipRow`, `StatChip`, `HpControl`, `EconomyBar`, `SpellRow`, `PreviewPopover` / `PreviewSheet`, `Toast`, `Icon`
- [x] Frame C: Combat, mobile 375 px (first)
- [x] Frame C: Combat, desktop
- [x] Frame B: Spellbook with hover preview (desktop) and bottom sheet (mobile)
- [x] Frame A: Dashboard, desktop + mobile
- [x] Pick game-icons for The Fool's spells/features + school fallbacks
- [x] Motion budget only (DESIGN.md §5); reduced motion works
- [x] Campaigns hub as landing page; hub routes + "All campaigns" link from the character frame (D38)
- [x] Campaign settings / New campaign frame (D40 defaults; low HP rolls setting, D44)
- [x] New character frame: inputs follow campaign methods; scores, modifiers, max HP computed (`engine/calc/hp.ts`)
- [x] Dashboard resources: three groups, `PipStepper`, description cards (D37); concentration separate from effects on you (D41)
- [x] Spell types: tags, tinted rows, Type filter, Active badge (D39, D43)
- [x] Combat without turn order (D42)
- [x] **Gate:** user reviews and signs off → log in DECISIONS.md (D45)

### M2 — Rules engine core (headless)
- [x] Types + zod schemas (DATA.md §4), including `Campaign` character rules
- [x] Seed fixture `data/characters/the-fool.json` + campaign #273 (TEST_CHARACTER §1–3)
- [x] SRD import script → `data/srd/`; report missing IDs
- [x] The Fool content: summaries in `data/srd` overlays / `data/content/`; mechanics in `data/mechanics/`
- [x] Calculations: mods (base + bonuses), prof, saves, skills, JoAT, passives, initiative, DC/attack, AC, weapon attacks, slots, resources, max HP from `hpEntries`
- [x] Command runner with Immer patches, validation levels, override flag, event log, undo
- [x] Commands: spells + concentration, damage/heal/temp, death saves, turn economy, effects + clock expiry, rests, manual adjusts, `levelUp` (adds one HP entry + 1 Hit Die)
- [x] Unit tests: TEST_CHARACTER §4 values (incl. level-up to 4)
- [x] Unit test: full acceptance scenario (TEST_CHARACTER §6)

### M3 — Shell, HUD, persistence
- [x] Layouts: desktop sidebar + detail panel, tablet drawer, mobile bottom nav
- [x] All screens routed; Phase 2+ screens show "Coming in Phase N"
- [x] Global HUD wired to store; adjust popovers
- [x] Dexie save after each command; load on start
- [x] Campaigns hub (live): list campaigns + characters, seed #273 with The Fool, create blank, duplicate, delete, import/export JSON
- [x] Campaign Setup (Phase 1 part, live): leveling, HP method, ability method. New character entry follows these methods
- [x] Reference: link cards + bookmarks + Credits page
- [x] Settings: reduced motion, automation level, export/import

### M4 — Spellbook (live)
- [x] Groups, slot rows with `− / +` and pip toggle
- [x] Preview (hover / tap / focus) + pin to detail panel
- [x] Cast flow with slot-level picker and upcast text; ritual option
- [x] Filters, search, favorites
- [x] Manage mode (known count vs limit, replace spell)

### M5 — Combat (live)
- [x] Start combat, round counter (no turn order, D42)
- [x] Economy bar; Start/End Turn resets
- [x] Action tabs; standard actions; weapon attacks
- [x] HP panel; concentration save prompt; death saves at 0 HP
- [x] Reactions usable off-turn; second reaction warns
- [x] Bonus-action-spell rule
- [x] Effects with round countdown; log + Undo
- [x] End combat converts rounds to game time

### M6 — Rest + Dashboard (live)
- [x] Short Rest dialog: Hit Dice spending, Song of Rest, preview diff
- [x] Long Rest dialog: 24 h + 0 HP checks, Hit Dice half cap, preview diff
- [x] Rests advance game clock
- [x] Dashboard: resources, effects, conditions, quick access, recent log
- [x] Gate: scenario steps 9–14 through real controls, including standalone time advancement

### M7 — Character Sheet + Exploration
- [x] Sheet sections (SPEC §5) with breakdown tooltips
- [x] Unify character status/log row with one Undo (gate before Sheet Edit mode)
- [x] Edit mode + overrides with ✎ marker
- [x] Ability scores: enter base per campaign method (rolled = typed, standard array = assign, point buy = 27-point check); bonuses listed separately
- [x] Level up (minimal): milestone button / XP threshold prompt; enter roll or take average; +1 Hit Die; XP hidden in milestone mode
- [x] Exploration: reuse Dashboard GameClockControl (D91); utility spells/rituals, skills + passives, active effects

### M8 — Phase 1 hardening
- [x] Playwright acceptance scenario at mobile + desktop sizes
- [x] PWA: installable, offline after first load
- [x] Keyboard pass; contrast check; reduced motion check
- [x] No dead buttons
- [x] Auto backups (before import/reset, after long rest)
- [x] Settings reset behavior (D107), with backup and confirmation
- [x] SPEC §8 checklist all true; device feel and full-session judgments remain in MANUAL_QA.md

### M9 — Inventory + Features
- [x] Define scope, task order and acceptance from existing item and feature data
- [x] Live Inventory: instance quantities, equipment toggles and container groups; AC/attacks update through logged commands
- [x] Catalogue items: add/remove instances, choose containers, edit notes; preserve legacy records and reject new container cycles
- [x] Reject incomplete item imports while preserving existing records and valid legacy item IDs
- [x] Currency adjustments and computed carried weight/capacity, including coins, purchase bundles and unknown weights
- [x] Attunement limit and explicit bond records, with focused-rest reminders and legacy record review
- [x] Item charge counters and explicit recharge prompts tied to rests/game time
- [x] Consumables and potions: entered rolls/outcomes, 2014 combat action costs, shared Combat Items controls
- [x] Portable custom items, saved with the character and retained by import/export
- [x] Features screen: origin groups, passive/active/triggered details, uses/shared pools, recharge, favorites and supported explicit toggles
- [x] Gate: general characters, cross-screen values, offline reload and exact Undo at phone/desktop widths; manual QA documented

### MA — Accounts + cloud sync (after M9; going online waits for hosting, Q1/Q28)
- [x] Sync-ready local storage: per-record change times and deletion markers, with migration and no behavior change for guests
- [x] Database schema and row-level security policies in the repo, so each account can only read and write its own rows
- [x] Optional sign-in screen, hidden until a sync provider is configured; guest mode stays the default
- [x] Two-way sync through the persistence layer with revision conflict checks; conflicts ask the user, never silently overwrite
- [x] Gate: guest-only use unchanged; sync tested against a local or mocked provider; hosting steps documented for the user

### M10 — Effects editor + Conditions
- [x] Engine: effects can end at your next turn's start or end, or at a rest; carry damage defenses; can be edited in place
- [x] Effect editor in Combat, Dashboard and Exploration: duration, end trigger, conditions, number modifiers, defenses, note; Sheet shows effect defenses
- [x] Condition consequences: advantage, disadvantage and auto-fail reminders on checks, saves and attacks; exhaustion levels; condition details in own words
- [x] Gate: phone and desktop widths, exact Undo, reload; manual QA documented

### M11 — Campaign Setup: sources + optional rules
- [x] Engine: campaigns save sources and optional rules (defaults off); choices from a removed book are kept and listed as conflicts
- [x] Campaign Setup: book and optional-rule toggles with conflict preview; enabling a book never enables its rules
- [x] Rules in play: rest variants change rest length; variant encumbrance slows you and adds roll reminders; potion as bonus action
- [x] Gate: phone and desktop widths, Undo, reload; feats, multiclassing and Tasha options recorded for M14

### M12 — Journal + Companions
- [x] Journal engine: narrative traits, notes, quests, NPCs, locations and dated session notes
- [x] Journal UI: character narrative, markdown notes, quests, NPCs, locations and session logs
- [x] Companions engine: companion definitions, owner-derived stats, independent live state and commanding
- [x] Companions UI: companions screen and combat actions with turn economy integration
- [x] Gate: phone and desktop widths, Undo, reload, manual QA documented

### M13 — Searchable Reference
- [x] Rules search: name search over bundled 2014 data; conditions show their SRD text
- [x] Quick tables and rules summaries in our own words
- [x] Gate: phone and desktop widths, reload, manual QA documented

### M14 — Full level-up wizard + more classes + multiclass
- [x] SRD creature import: SRD monster statblocks into `data/srd/`, searchable in Reference (D130); companion templates and the M15 tracker read from it
- [x] Engine, multiclass: `levelUp` can add a new class only when the campaign allows multiclassing; checks 2014 ability minimums for the old and new class; grants the smaller multiclass proficiency set
- [x] Engine, level choices: subclass at the class's subclass level; ASI (+2 or +1/+1, cap 20) or a feat only when feats are on; class picks such as Fighting Style, Expertise, Favored Enemy, Metamagic, Invocations
- [x] Engine, spells on level-up: new cantrips and spells known per class table, Wizard adds two spellbook spells, known casters may swap one spell; prepared counts recompute
- [x] Level-up wizard UI: class, HP, new features, subclass, ASI or feat, class picks, spells, review; applies as one undoable command; replaces the minimal level-up
- [x] Martial and half-caster classes end to end, levels 1–20: Barbarian, Fighter, Monk, Rogue, Paladin, Ranger; features, resources and slots checked per level
- [x] Full casters end to end, levels 1–20: Bard, Cleric, Druid, Sorcerer, Warlock, Wizard; Pact Magic and Mystic Arcanum, Sorcery Points, Wild Shape uses, Channel Divinity
- [x] Feats: SRD Grappler plus PHB feats in our own words in `data/content/`; ability, HP, initiative and proficiency effects applied, the rest shown as reminders
- [x] Tasha options behind campaign toggles: optional class features and custom origin; turning a toggle off keeps choices and lists conflicts (as M11)
- [x] Artificer (TCE, 2014-compatible, own words): class, infusions as choices, Battle Smith and Artillerist (D131)
- [x] Owner-derived companion templates: Ranger's companion (PHB 2014, Q23, HP uses the higher of its normal HP or 4 × ranger level), Steel Defender, Eldritch Cannon, Find Familiar forms
- [x] Guided character builder: race, class, background, ability method, skills, equipment and spells for a new character in any campaign; blank create stays available
- [x] Gate: build a Fighter 2 / Wizard 3 and a Warlock / Sorcerer through the wizard; one character per SRD class to level 5; phone and desktop widths, Undo, reload, manual QA documented

### M15 — Ally/enemy tracker
- [x] Engine, tracker: one encounter per character (Q31) with combatants (you, companions, allies, enemies), initiative order, round and turn; logged and undoable
- [x] Engine, combatants: add from an SRD creature or a quick custom entry (name, AC, HP, initiative bonus); groups get numbers ("Goblin 2"); HP is average or a roll the player enters
- [x] Engine, turn flow: next turn moves through the order; your turn start resets your action economy; rounds drive existing effect timers; companions act on their own or the owner's initiative
- [x] Tracker UI in Combat: initiative list, quick damage and heal, conditions, defeated toggle, statblock preview; compact at 375 px
- [x] Hits, saves and damage dealt stay player-entered; the tracker warns (concentration, 0 HP) but never decides
- [x] Gate: run a three-round fight with The Fool, a companion and three enemies; phone and desktop widths, Undo, reload, manual QA documented

### M16 — Dice roller, themes, more books
- [x] Optional dice roller (off by default, Settings toggle): roll from attack, damage, save and check buttons; roll history; results never applied without the player (Q5)
- [x] Parchment theme and theme picker (system, dark, parchment); tokens only
- [x] Backups UI: export and import all data, restore preview, reminder when no recent backup
- [x] Xanathar's and Tasha's packs in our own words (Q6): subclasses, races, spells, feats; Artificer Alchemist and Armorer
- [x] Search and lists respect each campaign's books; content packs appear in Reference
- [x] Journal shows formatted Markdown safely (D129)
- [x] Portrait upload (Q12): image resized and stored on the device; icon stays the default
- [x] Rules review with the user: Q21, Q22, D80 and every default ruling; DECISIONS updated with the answers
- [x] Gate: switch themes, back up and restore, add a Tasha subclass, roll and apply damage by hand; phone and desktop widths, offline reload, manual QA documented

### M17 — Newbie-friendly character creation
- [x] Data, guidance schema: `data/content/guidance.json` (own words) with a zod schema; a test fails if any class, subclass, race or background in the registry lacks an entry
- [x] Content, classes and subclasses: role, difficulty (Easy/Medium/Hard), main abilities, strengths, weaknesses, suggested skills and starter spells with a reason, for every class and subclass in the app (SRD, PHB, Xanathar, Tasha)
- [x] Content, races and backgrounds: one-line pitch, good-with notes (for example "Hill Dwarf: extra HP suits any front-liner") and suggested pairings
- [x] Engine, suggestions: pure functions for a suggested standard array or point-buy spread from class and race, skill tags from strong abilities, and starter spell picks; tested, never auto-applied
- [x] Device settings: creation mode (Step by step or One page, Step by step by default) and a Beginner hints toggle (on by default); switching mode keeps everything entered
- [x] Step-by-step UI: Name, Race, Class, Background, Level, Abilities, Choices, Review; Back and Next, a step indicator, each step checks its own choices; Review shows the computed sheet before Create
- [x] Choice cards in both modes: race, class, background and subclass options show pitch, difficulty, strengths and weaknesses before picking (subclass cards arrive with the level choices in task 9)
- [x] Suggestions in both modes: Suggested scores button, Recommended tags on skills and spells with a one-line reason, synergy notes for the current race, class and background
- [x] Starting above level 1: subclass and ASI or feat picks for each level, with subclass cards, in a Levels step (One page: Level choices section); class picks and per-level spells are left to the To do list
- [x] Engine, to-do list: pure `pendingChoices` lists what a character still has to decide: subclass, ASI or feat, class picks (fighting style, Expertise, invocations, metamagic, infusions), cantrips, spells known, spellbook spells, and prepared spells below the daily number; each item links to where it is done
- [x] To-do UI: after a level-up, a summary of what changed (new features, HP, slots, proficiency) and a To do badge on the HUD and Dashboard that opens the list; items clear themselves when done, optional ones (preparing spells) can be dismissed
- [x] Gate: a beginner builds a level 1 Fighter and a level 5 Wizard step by step using only suggestions; an expert builds one on One page with hints off; phone and desktop widths, reload mid-build; level a Wizard and a Cleric, skip choices, and clear them from the To do list; manual QA documented

### M18 — Print and PDF sheet
- [x] Print view at `/characters/:id/print`: identity, abilities, saves, skills, AC, HP, attacks, features, inventory and spells, all computed by the engine
- [x] Print styles: light paper colours whatever the theme, clean page breaks, optional spell and feature summary pages
- [x] Print / Save as PDF button on the sheet uses the browser's print dialog (no PDF library); works offline
- [x] Gate: print The Fool and a level 5 Wizard to PDF in Chrome and on a phone; checks match the sheet; manual QA documented

### M19 — Physical checks and spell components
Rules: PHB 2014 chapters 7–8 (jumping, lifting, suffocating, food, travel, falling) and chapter 10 (components, focus). Numbers are computed; the DM still rules on edge cases.
- [x] Engine, body numbers (`src/engine/calc/physical.ts`): long jump (running = STR score ft, standing = half), high jump (running = 3 + STR mod ft, min 0; standing = half), push/drag/lift (2 × carrying capacity), hold breath (1 + CON mod minutes, min 30 s), choking rounds (CON mod, min 1), days without food (3 + CON mod, min 1), climb and swim speed (half speed unless a feature grants one). Each value returns a breakdown. Unit tests for The Fool and a STR 8 and STR 20 character
- [x] Engine, modifiers: Remarkable Athlete adds STR mod to running long jump; active *Jump* spell triples jump distance; Athlete feat makes the run-up 5 ft; Step of the Wind shows "double jump distance" as a reminder only. Sources come from features and active effects, never hard-coded names in the UI
- [x] UI, Explore panel "Movement and body": the numbers above as stat chips with breakdowns; works at 375 px
- [x] UI, Reference quick tables: travel pace (fast, normal, slow with their effects), forced march (CON save DC 10 + 1 per extra hour), falling (1d6 per 10 ft, max 20d6). Text in our own words
- [x] Engine, material components: classify each spell's material as none, focus-covered (no cost, not consumed), costly (gp parsed from the text) or consumed. Test with Shatter (covered), Revivify (costly and consumed) and Identify (costly, kept)
- [x] Engine, focus rules: Bard instrument, Cleric and Paladin holy symbol, Druid druidic focus, Sorcerer, Warlock and Wizard arcane focus, Artificer thieves' or artisan's tools (infusion item too); a component pouch works for any class; Ranger has no focus. Read from carried or equipped items
- [x] UI, cast note: when casting, show "Material covered by your Flute" or "Needs a 300 gp diamond (consumed)". It warns when nothing covers it but never blocks the cast
- [x] Gate: The Fool jumps (breakdown checked), casts Shatter with the flute equipped and without it; a Wizard casts Identify without a pearl and sees the warning; phone and desktop widths, Undo, reload; manual QA documented

### M20 — Tools directory
Sources: [awesome-dnd](https://github.com/flamableconcrete/awesome-dnd) (CC0) plus the user's list; one entry per tool, duplicates merged.
- [x] Data: `data/content/tools.json` with zod schema: id, name, url, objective, platforms, cost (free, freemium, paid), one-line summary in our own words, `ai` flag, search synonyms. A test fails on duplicate ids or urls
- [x] Content, objectives: Play online (VTTs), Maps and battle maps, Dungeon and town generators, Tokens and art, Miniatures and 3D printing, AI art and 3D pipeline, Music and ambience, Character builders and rules lookup, DM prep and campaign notes, Other game systems (marked "not supported by this app")
- [x] UI, Reference > Tools: groups by objective, filters for free only, platform and AI; each card opens the site in a new tab; works offline as a list (links need internet)
- [x] Script `npm run check:tools`: reports dead links; run by hand, not in CI. Credits screen thanks awesome-dnd
- [x] Gate: find a free map maker on a phone, filter out AI tools, open one link; manual QA documented

### M21 — Find and Related links
- [x] Engine, search index (`src/engine/calc/find.ts`): one ranked list over app places and actions (screens, panels, commands such as "Long rest"), the open character's spells, items and features, rules (reuse `searchRules`) and tools; synonyms ("jump" finds Movement and body, "PDF" finds Print). Pure and tested
- [x] Registry of places: every screen and panel registers an id, title, route, section anchor and synonyms in one file; a test fails if a built route has no entry. Add the rule "new sections register a Find entry" to AGENTS.md
- [x] UI, Find: top-bar search icon, Ctrl/Cmd+K and `/` open it; results grouped (Go to, Do, Your character, Rules, Tools); Enter goes there, scrolls to the section and highlights it briefly
- [x] UI, Related links: small "Related" row on key panels (Jump next to Athletics, Falling next to Jump, Focus next to spell components). Suggest only; never redirect on its own
- [x] Gate: from the Dashboard, reach Jump, Print, Shatter, Long rest and a map tool in two steps or fewer, by keyboard and by touch; manual QA documented

### M26 — Friend-testing fixes
Details in [PLAN.md](PLAN.md).
- [x] 1. Number fields
- [x] 2. True Neutral
- [x] 3. Spell Pending
- [x] 4. No sample character
- [x] 5. Accounts easy to find
- [x] 6. Cautions stand out
- [x] 7. Headings and subclass cards
- [x] 8. PHB backgrounds
- [x] 9. Stats button for summons
- [x] 10. Gate

### M39 — Themes
Details in [PLAN.md](PLAN.md).
- [x] 1. Foundation: registry, tokens, contrast test, effect levels
- [x] 2. Theme picker
- [x] 3. Midnight
- [x] 4. Title and background framework
- [x] 5. Prism
- [x] 6. Tidewater
- [x] 7. Fire, Nine Hells, Icewind Dale
- [x] 8. Feywild, Shadowfell, Underdark
- [x] 9. Astral Sea, Mechanus, Barovia, Mount Celestia
- [x] 10. Gate

### M40 — Campaign sharing and join requests

- [x] Share campaign links and request membership by campaign ID, with owner or DM approval
- [x] Bring an existing character through an explicit, undoable copy that preserves the original
- [x] Open party characters in a separate reader, with private journals and history excluded
- [x] Preserve private campaigns and characters when IDs match another device's records
- [x] Verify approval flows, offline viewing and layouts at 375 px and desktop width; live database permissions remain a hosting check
- [x] Fix the join-request migration syntax and verify real PostgreSQL compilation, retries and approval permissions

### M41 — Artificer equipment infusions

- [x] Assign equipment infusions from Features, Inventory and the long-rest review
- [x] Compute weapon, armor, focus and speed bonuses; respect required attunement and active limits
- [x] Keep applications through rests and exports, and preserve older saves and Undo
- [x] Verify switching to Rolled preserves Artificer availability and explain source requirements
- [x] Check phone and desktop layouts
- [x] Restrict newly learned infusions by Artificer level and known limit in To do, creation and level-up
- [x] List each Tasha’s replica recipe at its Artificer level and show known infusions in To do
- [x] Show learned and open infusion slots together, add eligible common recipes, and support one replacement per Artificer level-up
- [x] Audit the Tasha Artificer and Xanathar spell links. Correct missing spells, character calculations, limited uses and focus reminders
- [x] Add Spell-Storing Item tracking and Arcane Firearm focus selection
- [x] Add Experimental Elixirs and Restorative Reagents
- [x] Add Guardian and Infiltrator Arcane Armor
- [x] Track active Replicate Magic Item infusions
- [x] Track the Homunculus Servant infusion
- [x] Add the three cannon forms, audit all bundled companion templates and compute spell-summon forms and upcasting
- [x] Reproduce the friend's missing Artificer using his actual campaign settings and deployed app (owner confirmed it works, 2026-12-21)

### M43 — Friend-testing fixes: accounts, profiles and joining (live verification pending)

Follow [PLAN.md](PLAN.md#m43--friend-testing-fixes-accounts-profiles-and-joining). Build before M42. One task per commit; bug tasks start with a failing test or reproduction.

- [x] T1: Turn off email confirmation (D231), document it, and explain rate-limit errors
- [x] T2: Give sample characters fresh IDs and start the store empty
- [x] T3: Make the sync chip explain paused sync, jump to highlighted choices, and replace "Saved locally" with one clear status
- [x] T4: Reproduce the join reports with two-account tests
- [x] T5: Rebuild joining as join, then an explicit Copy or Move of chosen characters
- [x] T6: Add Copy and Move to campaign from Party and campaign cards
- [x] T7: Show the DM seat, choose DM or Player when joining, and lock a taken seat
- [x] T8: Require a unique display name at signup and prompt existing accounts
- [x] T9: Add the Profile button and screen with uploadable avatar and default mask
- [ ] T10: Verify all flows at both widths and with two live test accounts

### M44 — Phone navigation and screen cleanup (done)

Follow [PLAN.md](PLAN.md#m44--phone-navigation-and-screen-cleanup) after M43. One task per commit.

- [x] T1: Phone bar Home · Sheet · Spells · Inv · Combat · More, packed to fit (D232)
- [x] T2: Group More and the sidebar into main and secondary screens with a divider
- [x] T3: Hide the Game Clock behind a Settings switch
- [x] T4: Remove the empty Details button where details open as a sheet
- [x] T5: Put spell filters behind one Filter button and add Sort
- [x] T6: Weightless magic containers with capacity, contents and unit-based custom items
- [x] T7: Verify at both widths and across themes

### M42 — Recognizable icons and creation cards (done)

Follow [PLAN.md](PLAN.md#m42--recognizable-icons-and-creation-cards) after M44. One task per commit.

- [x] T1: Produce the class-icon board and creation mockups at 375 px and 1440 px
- [x] T2: Add shared class/subclass icons and character portrait fallbacks
- [x] T3: Replace the class picker with accessible selection cards in both creation modes
- [x] T4: Use subclass cards in creation, level-up and To do
- [x] T5: Extend cards to race and background choices with search for larger lists
- [x] T6: Refine guidance, review and navigation while preserving drafts
- [x] T7: Verify recognition, accessibility, themes and unchanged character results at both widths

### M45 — Compendium (done)

Follow [PLAN.md](PLAN.md#m45--compendium). Started before M42 at the owner's request.

- [x] T1: Catalog helpers over the bundled registry with filters, including item tier and type
- [x] T2: Compendium screen with tabs, search, filters and details panel
- [x] T3: Detail pages for classes, subclasses, races, backgrounds, feats and spells
- [x] T4: "Plan this" wishlist notes in the Journal
- [x] T5: Verify at both widths, offline and across themes

### M46 — Combat around "I got hit"

Follow [PLAN.md](PLAN.md#m46--combat-around-i-got-hit) after M45. Owner reviews the design before building.

- [x] T1: Owner review of the [Took a hit mockup](COMBAT_HIT_DESIGN.md), follow-ups and Effects on me
- [x] T2: Typed damage with resistance, immunity and vulnerability
- [x] T3: Follow-up suggestions to confirm or dismiss
- [x] T4: Effects on me with impact and end condition
- [x] T5: Combat starts from a logged hit or initiative
- [x] T6: Verify at both widths

### M47 — Party character viewer

Follow the [viewer plan](PARTY_READER_PLAN.md), one task per commit.

- [x] T1: Add the reader frame, compact Sheet and details layout.
- [x] T2: Show spell pools and clickable spell descriptions.
- [x] T3: Add inventory search, containers and item details.
- [x] T4: Add feature details and companion stat blocks.
- [x] T5: Verify permissions, sync, offline use and both widths in browser tests.

The live two-account check uses the disposable Supabase setup from M43.

### M48 — Verify character

- [x] Scan the current save against supported 2014 rules and link findings to the relevant screens.

### M49 — Character viewing links

- [x] Publish, update and revoke a view-only snapshot for an owned character, including one on the Bench.

### M50 — Monsters in the Compendium

- [x] T1: Extract text and chapters from the four PDFs
- [x] T2: Parse stat blocks and lore; match the SRD gold set
- [x] T3: Validate with stat math and clear the review queue (289 blocking findings deferred, see Q53)
- [x] T4: Merge duplicates and load the private pack in the app
- [x] T5: Monsters tab in the Compendium
- [x] T6: Verify at both widths and across themes

### M51 — Conditions and effects

- [x] T1: Status data and schema (own words, 2014 only)
- [x] T2: Conditions tab in the Compendium
- [x] T3: Underlined effect names in spell, monster and Compendium text
- [x] T4: Character Conditions and Effects on me open the same pages
- [x] T5: Verify at both widths and across themes

### M56 — Backstory, Wishlist and Inspiration count

- [x] T1: Backstory screen
- [x] T2: Optional Story step in creation
- [x] T3: Sheet link and print page
- [x] T4: Wishlist
- [x] T5: Inspiration count as a campaign house rule
- [x] T6: Verify at both widths

### M57 — DM edits party characters

- [x] T1: Co-DMs
- [x] T2: "DM can edit characters" switch and notice
- [x] T3: Edit as DM mode
- [x] T4: Change queue on the server
- [x] T5: Owner's app applies changes
- [x] T6: Player view: badge, From DM filter, Undo stops at DM changes
- [x] T7: DM history tab
- [ ] T8: Live check and both widths

### M58 — Undo requests for DM changes

- [x] T1: Server tables and policies
- [x] T2: Request an undo
- [x] T3: Review requests
- [x] T4: Apply with overlap check
- [ ] T5: Live check and both widths

### M59 — Guild dues and other upkeep

- [x] T1: Upkeep schema and commands
- [x] T2: Due check against the game clock
- [x] T3: Upkeep section, Guild dues offer, reminders
- [x] T4: Feature summary and duplicate item note
- [x] T5: Gate

### M62 — Item bonuses
- [x] T1 Plan and decisions
- [x] T2 Engine: bonus data, active rule, sheet and resistances
- [x] T3 Catalogue bonuses for SRD, Tasha and Xanathar
- [x] T4 Engine: base weapon or armor for magic items
- [x] T5 Custom item Bonuses section
- [x] T6 Inventory shows bonuses, state and "Choose base"
- [x] T7 Gate

### M61 — Campaign day
- [x] T1 Plan and decisions
- [x] T2 Engine: day-only clock
- [x] T3 Screens show days only; "New day?" after a long rest
- [x] T4 Engine: campaign day events, align, undo of a day change
- [x] T5 Supabase migration and row-level security tests
- [x] T6 Sync and applying day changes on the owner's device
- [x] T7 Party screen, Game Clock card, badge, Find entry
- [x] T8 Gate

### M60 — Party assets

- [x] T1: Design review
- [x] T2: Engine module for asset events
- [x] T3: Server events table and policies
- [x] T4: Sync with offline queue
- [x] T5: Assets UI with vehicles and history
- [x] T6: Treasury and loot
- [x] T7: DM lock and remove
- [ ] T8: Gate and live check

### M52–M55 — DM tools (later)

Not started. Draft tasks are in [PLAN.md](PLAN.md); they wait for the user's go-ahead.

## Review fixes

- [x] Audit all 12 classes across the 2014 PHB, Xanathar's and Tasha's. Restore missing subclasses, spells, picks and verified class mechanics.
- [x] Add Bard Magical Secrets, Warlock Mystic Arcanum by tier and Wizard Arcane Recovery.
- [x] Add Wizard Cantrip Formulas, Spell Mastery, Signature Spells and Stars Druid’s free Guiding Bolt castings.
- [x] Track active Bladesong and Champion weapon critical thresholds.
- [x] Add Divine Soul affinity, shared psionic actions and recovery, and third-caster school limits.
- [x] Add Monk Dedicated Weapon during rest and apply Martial Arts to eligible equipped weapons.
- [ ] Add the remaining class choices and tracked feature uses listed in the class audit.
- [x] Add Vortex Warp for Artificer, Sorcerer and Wizard under the optional Strixhaven source
- [x] Add catalogue items and create custom contents directly from magic containers
- [x] Group standard Artificer infusions and Replicate Magic Item recipes under a shared known limit
- [x] Offer open prepared-spell picks during level-up and show automatic Artificer subclass spells separately
- [x] Find all Rhythm-Maker’s Drum variants with common apostrophe and hyphen spellings
- [x] Add the Xanathar’s and Tasha’s magic-item catalogs and variants to Compendium
- [x] Add all three Amulet of the Devout variants to Compendium
- [x] Complete the [Compendium redesign](COMPENDIUM_REDESIGN.md) for all seven tabs
- [x] Scroll casting class, search and spell lists together in Manage spells
- [x] Widen the desktop spell review after a long rest and show selected and available spells side by side
- [x] Audit class and subclass choices, fix missing cantrips and spell lists, and verify Channel Divinity in Combat
- [x] Put Combat Statistics first on the desktop Sheet while preserving phone and tablet order

- [x] Share multiclass ASI accounting between To do and saved choices
- [x] Keep Steady Aim's speed restriction through Dash until the turn ends
- [x] Prevent proficiency changes from leaving dependent expertise invalid

### Side — Bloom Day and Bloom Night themes ([BLOOM_THEMES_PLAN.md](BLOOM_THEMES_PLAN.md))

- [x] Foundation: both themes, Garden group, Gaegu font, still swirl and grain background
- [x] Sticker controls: outlined buttons, cards and inputs; solid spell rows
- [x] Title and headings: outlined hand-drawn title and headings
- [x] Swirl shader at full effects
- [x] Flower art set (user approves)
- [x] Desktop garden frame, petals and sparkles
- [x] Gate: screenshots, checks, docs

### Side — Hidden theme rework ([THEME_REWORK_PLAN.md](THEME_REWORK_PLAN.md))

- [x] Shared groundwork: one side-frame system for any theme's art
- [x] Barovia (look, frame, gate)
- [x] Feywild (look, frame, gate)
- [x] Icewind Dale (look, frame, gate)
- [x] Elemental Plane of Fire (look, frame, gate)
- [x] Nine Hells (look, frame, gate)
- [x] Shadowfell (look, frame, gate)
- [x] Underdark (look, frame, gate)
- [x] Astral Sea (look, frame, gate)
- [x] Mechanus (look, frame, gate)
- [x] Mount Celestia (look, frame, gate)
- [x] Prism (look, frame, gate)

## Backlog (not scheduled)

- Live site: Cloudflare Workers at https://omnidnd.kamivour.workers.dev, with existing Supabase accounts; Netlify retired ([HOSTING.md](HOSTING.md)).
- Moved to PLAN.md: automatic sync (M22), shared campaign for a party or DM (M24), party view (M24)
- Later DM ideas (after M25): map import, monsters and NPCs, rewards, DM level-ups, ambient sounds, party rests and clock, notes and handouts, shared encounter tracker. Research and suggested phases: [DM_RESEARCH.md](DM_RESEARCH.md) (D277)
- Later: spell import from user-pasted text
- Later: connect companion creation costs and concentration directly; current companion records follow actions already recorded through Features/Spells.
- Later: Observant +5 passives and Dual Wielder AC (apply by hand for now)
- Later: session recap generated from the event log

## Session log
- 2026-12-29 — Player feedback: Import character on the Campaigns page, Level up on the character's Home, and a search box in level-up spell lists (D311).

Newest first. One line per task, about 25 words at most.

- 2026-12-29 — Injuries list with the d20 injury table; scars change Persuasion and Intimidation rolls, a limp lowers speed, the rest are notes.
- 2026-12-28 — Spell text shows the caster’s current spellcasting modifier, taken from the sheet for each class or feat.
- 2026-12-28 — Public character links no longer open the device database; the monster pack now loads with the workspace, not on every page.
- 2026-12-28 — Player feedback: feats can be added, changed or removed after level-up by the owner or the DM (`changeFeat`, Manage feats panel).
- 2026-12-27 — Fix: party copies keep story, traits and Wishlist; the M40 database trigger was emptying them. Migration 20261227120000 must be run on the live project.
- 2026-12-23 — M62 T7: gate passed at both widths; six manual checks added. M62 is built.
- 2026-12-23 — M62 T6: Inventory shows item bonuses with Active, Needs equip or Needs attunement; magic weapons and armor offer a base item.
- 2026-12-23 — M62 T5: custom items take always-on bonuses by type and number; limits from imported items are kept.
- 2026-12-23 — M62 T4: magic weapons and armor take stats from their base; single bases apply alone, several need a recorded choice.
- 2026-12-23 — M62 T3: 86 catalogue items carry always-on bonuses; conditional and activated effects stay notes.
- 2026-12-23 — M62 T2: item bonuses feed AC, saves, checks, attacks, spells, speed, scores and resistances while equipped and attuned; HP lowers when max HP drops.
- 2026-12-23 — M62 T1: planned item bonuses (gear changes the sheet, bases for magic weapons and armor, custom item bonuses); decisions D305–D307.
- 2026-12-23 — M61 T8 gate: full browser run passes at both widths; party mock run passes except the known Bench link check. Live check waits for a throwaway project.
- 2026-12-23 — M61 T7: campaign day on the Party screen, Game clock card, New day step and badge; suggest, agree, accept, reject and undo.
- 2026-12-23 — M61 T6: day events queue offline and sync; each owner's app moves its own characters to the campaign day and back on Undo.
- 2026-12-23 — M61 T5: campaign day events table; only DMs change the day, players suggest or cancel; row-level security tests.
- 2026-12-23 — M61 T4: replay of shared day events; characters follow, align to and undo a campaign day, keeping the player's later changes.
- 2026-12-23 — M61 T3: day picker on the Game clock, “New day?” step after a long rest; full browser run passes at both widths.
- 2026-12-23 — M61 T2: the clock counts days only; rests stop at midnight and never change the day; dawn recharge follows the day.
- 2026-12-23 — M61 T1: planned the shared campaign day: days only, player suggestions, DM decides, real Undo.
- 2026-12-22 — Fix: spell cards opened from pick lists inside dialogs now scroll with the mouse wheel.
- 2026-12-22 — Fix: character builder has its own Hit points step, so HP rolls no longer sit under Choices.
- 2026-12-22 — M60 T8 partly: full browser run passes at both widths, party mock run passes except the known Bench link test; seven QA items. Live check waits for a throwaway Supabase project.
- 2026-12-22 — M60 T7: DM locks or unlocks party assets; player changes made while locked show as not applied; DM removes vehicles and loot, undoable.
- 2026-12-22 — M60 T6: Treasury with Put in and Take out paired with the character's purse (undo refunds both); DM adds or removes coins; loot with Claim into inventory and Return.
- 2026-12-22 — M60 T5: Party assets on the Party screen: add, damage, repair and change vehicles; history with authors and Undo; waiting-to-send line; Find entry.
- 2026-12-22 — M60 T4: asset changes queue on the device, send in order on sync (a resend is skipped), pull in server order; realtime wakes other members.
- 2026-12-22 — M60 T3: party_asset_events table; members and DMs add events as themselves, read their campaign's events; no updates or deletes.
- 2026-12-22 — M60 T2: party assets engine replays append-only events: vehicles with damage threshold, treasury, loot claims, DM lock and remove, undo with overlap check.
- 2026-12-22 — M60 T1: owner approved the party assets mockups; keep Log anyway for damage below the threshold.
- 2026-12-22 — M59 T5: full browser run at 375 and 1440 px passes; four manual QA items for dues, reminders and the 30-day month. M60 mockups ready for review.
- 2026-12-22 — M59 T4: Guild Membership summary names 5 gp monthly dues; a custom item named like a feature gets a note that it may be a duplicate.
- 2026-12-22 — M59 T3: Recurring costs on Inventory (add, change, remove, Guild dues offer); Costs due with Pay and Skip on Home and To do; badge counts them.
- 2026-12-22 — M59 T1–T2: recurring costs (upkeep) with add, edit, remove, pay and skip, logged and undoable; due check counts missed periods; month is 30 days.
- 2026-12-22 — Fix: items made by an artificer's Replicate Magic Item no longer count as disallowed books in campaign and move warnings.
- 2026-12-22 — Fix: while editing as DM, Long Rest, Short Rest, level up, game time and currency previews run on the party copy instead of showing view only.
- 2026-12-22 — M46 T6: full browser run at 375 and 1440 px; eight manual QA items for hits, follow-ups, effects and combat start.
- 2026-12-22 — M46 T5: Took a hit outside combat starts combat (untick for traps); entering an initiative d20 on Combat or the HUD starts combat and shows the total.
- 2026-12-22 — M46 T4: Effects on you lists what each effect changes (conditions with summaries, bonuses, defenses) next to how it ends; End and Undo update Home, Combat and Sheet.
- 2026-12-21 — M46 T3: sourced hits queue a follow-up that survives reload; record a confirmed condition or dismiss it; focus moves there after logging.
- 2026-12-21 — M46 T2: Took a hit on Home and Combat logs typed damage; recorded resistances, immunities and vulnerabilities apply before temp HP, with a preview.
- 2026-12-21 — M46 T1: owner approved the Took a hit design, follow-ups, Effects on me and opening Combat from a hit.
- 2026-12-21 — M41 closed: owner confirmed the Artificer report is resolved. Supabase now has the M57 and M58 migrations; live account checks remain.
- 2026-12-21 — M58 T5 partly: full browser run passes at both widths (one timing flake passed on rerun); manual QA added. Live two-account check needs a throwaway Supabase project.
- 2026-12-21 — M58 T4: accepted undo runs on the owner's app as one logged DM event; refused with "changed since" when a later change touched the same values; both sides see the result.
- 2026-12-21 — M58 T3: Party screen shows "N undo requests waiting" to the DM and co-DMs, with changes, reason, reply and Accept or Reject; Edit as DM hides for players who left.
- 2026-12-21 — M58 T2: From DM log lets the player pick changes from one group, write a required reason and ask the DM to undo; each change shows its request state.
- 2026-12-21 — M57 T8 partly: full browser run passes at both widths; manual QA added. The live three-account check still needs a throwaway Supabase project.
- 2026-12-21 — M58 T1: server tables for undo requests, decisions and results; only the owner asks, only DMs decide once, nobody edits or deletes.
- 2026-12-21 — M57 T7: DM and co-DMs get a DM history tab on each party character: groups with note, sender and waiting, applied or failed with the reason.
- 2026-12-21 — M57 T6: Home shows "The DM changed N things" until Seen; the log gets a From DM filter with who, note and before → after; Undo stops at DM changes.
- 2026-12-21 — M57 T5: the owner's app applies waiting DM changes on sync in server order, logs them by the DM with the note, and records applied or failed once.
- 2026-12-21 — M57 T3: Edit as DM opens a member's character with a DM banner; changes stay local and undoable until Send; Backstory, Wishlist and Journal stay read-only.
- 2026-12-21 — M57 T4: server tables for DM changes and their results, in server order; only the owner and DMs read them; nobody edits or deletes them.
- 2026-12-21 — M57 T1–T2: DM appoints or removes co-DMs, co-DMs can step down; DM switch for DM changes (on by default); notices on Party and Bring a character.
- 2026-12-21 — M56 T6: full browser run at phone and desktop widths passes; manual QA list for the backstory, wishlist and Inspiration count added.
- 2026-12-21 — M56 T5: Inspiration becomes a count; campaign option Inspiration stacks with optional cap; Sheet shows a − / + counter; party overview shows the number.
- 2026-12-21 — M56 T4: Wishlist screen (text, tag, done, edit, remove); Plan this adds linked lines; old plans move over; party copies share story and wishlist only.
- 2026-12-21 — M56 T3: Sheet identity card previews the backstory with Read more or Add backstory; party reader links to it; print adds an optional Backstory page.
- 2026-12-21 — M56 T2: optional Story step before Review (backstory plus folded traits, Skip for now); text lands on the Backstory screen.
- 2026-12-21 — M56 T1: Backstory screen with story, traits, relationships and appearance; Journal keeps notes; party reader gets a Backstory section.
- 2026-12-21 — Planned M56–M58: Backstory screen and Story step, Wishlist, Inspiration count, DM and co-DM edits with a locked record, undo requests.
- 2026-12-06 — Feedback fix: option picks name hidden Tasha's styles (e.g. Blessed Warrior) and link to Campaign settings to turn them on.
- 2026-12-03 — Phone scroll lag: touch screens show generated photo backgrounds on one fixed layer instead of fixed vector scenes; desktop unchanged.
- 2026-12-03 — Theme picker lag on phones: swatches use generated photo previews (npm run generate:previews) instead of full SVG scenes.
- 2026-12-03 — Prism gate: phone and desktop checked, smooth at full, still at off; offered in Settings; no hidden themes remain.
- 2026-12-03 — Prism frame: glass rod, prisms with rainbows, crystal points, orbs, cubes, diamond, glints, clusters on a glass ledge; drifting bokeh.
- 2026-12-03 — Prism look: ribbon and shard scene, Sora headings, Outfit body, glass cards with rainbow edge and foil sheen, iridescent main button.
- 2026-12-03 — Mount Celestia gate: phone and desktop checked, smooth at full, still at off; scene terraces softened; now offered in Settings.
- 2026-12-03 — Mount Celestia frame: laurel columns, sun disc, doves, clouds, wreath, lyre, plumes, flaming urn; rising glints; rays and mist drawn over the scene.
- 2026-12-03 — Mount Celestia look: cloud-sea mountain scene with columns, Forum headings, Lora body, marble cards with gilded edge, gold-leaf main button.
- 2026-12-03 — Mechanus gate: phone and desktop checked, smooth at full, still at off; now offered in Settings.
- 2026-12-03 — Mechanus frame: piston rod, ticking gears, pendulums, gauges, spring, gearbox, valve; background gears dimmed.
- 2026-12-03 — Mechanus look: gear hall scene, Federo headings, Saira Semi Condensed body, brushed steel cards with brass brackets, clicking buttons.
- 2026-12-03 — Astral Sea gate: phone and desktop checked, smooth at full, still at off; now offered in Settings.
- 2026-12-03 — Astral Sea frame: silver cord, stars, planets, moonlet, comet, rocks, astrolabe; full effects are see-through over the painted nebula.
- 2026-12-03 — Astral Sea look: nebula and island scene, Marcellus headings, Jost body, silver-edged glass cards with corner stars, silver button.
- 2026-12-03 — Underdark gate: phone and desktop checked, smooth at full, still at off; now offered in Settings.
- 2026-12-03 — Underdark frame: dripstone, stalactites, spider, web, amethyst, glowcaps; full effects glow is see-through over the painted cavern.
- 2026-12-03 — Underdark look: faerzress cavern scene, Almendra headings, Overlock body, uneven chipped stone cards with fungus glow, crystal button.
- 2026-12-03 — Shadowfell gate: phone and desktop checked, smooth at full, still at off; now offered in Settings.
- 2026-12-03 — Shadowfell frame: ink trunk, ravens, wraiths, mirrors, feathers, hourglass, lilies; full effects fog is see-through over the scene.
- 2026-12-03 — Shadowfell look: fog and ink-tree scene, IM Fell English headings, EB Garamond body, gloomy inset cards, ash-paper main button.
- 2026-12-03 — Nine Hells gate: phone and desktop checked, river dimmed behind text, smooth at full, still at off; now offered in Settings.
- 2026-12-03 — Nine Hells frame: chain, contracts, seals, sigils, imps, spikes and grate; full effects add turning sigils, cinders, summoning circle and citadels.
- 2026-12-03 — Nine Hells look: Avernus scene with summoning circle, Grenze Gotisch headings with red ink, Spectral body, riveted notched cards, stamp button.
- 2026-12-03 — Fire gate: phone and desktop checked, smooth at full, still at off; Fire is now offered in Settings.
- 2026-12-03 — Fire frame: basalt column, lava drips, flames, salamanders, obsidian and braziers; dancing flames, pulsing lava and sparks at full.
- 2026-12-03 — Fire look: painted basalt forge, Metamorphous headings, Barlow Semi Condensed body, bevelled obsidian cards with molten underglow.
- 2026-12-03 — Icewind Dale gate: phone and desktop checked, 60 fps, still when off; lining figures in all reworked theme fonts; unhidden.
- 2026-12-03 — Icewind Dale frame: birch, icicles, boughs, owl, crystals, wolf and rune stone; turning crystals, pulsing runes and flakes at full.
- 2026-12-03 — Icewind Dale look: painted aurora valley, Uncial Antiqua headings, Alegreya Sans body, bevelled ice cards with frost corners.
- 2026-12-03 — Feywild gate: phone and desktop checked, 60 fps at full, still when off; theme unhidden.
- 2026-12-03 — Feywild frame: vine, wisteria, butterflies, bluebells, mushrooms and ferns; sway, wingbeat, glow and fireflies at full.
- 2026-12-03 — Feywild look: painted glade with wisteria trees, Cormorant italic headings, Nunito body, leaf-shaped cards with iridescent edge.
- 2026-12-03 — Barovia gate: checked phone and desktop, 60 fps at full, still when off; moon raised and dimmed; theme unhidden; D283.
- 2026-12-03 — Barovia frame: iron bars, lanterns, branches, crows, roses, gravestones, candles; flicker, swing and bats at full; shader moon and castle match.
- 2026-12-03 — Barovia look: painted castle scene, Pirata One headings, Crimson Pro body, scooped filigree cards, candlelit buttons; spell rows solid over scenery.
- 2026-12-03 — Theme rework groundwork: the Bloom side frame became a shared system, so any theme can add its own margin art and drifting pieces.
- 2026-12-02 — Bloom polish: all text in the hand font with a soft shadow; tall buttons get 24 px corners so text clears the outline; picker previews keep their fonts.
- 2026-12-02 — Bloom gate: both themes checked at phone and desktop width, smooth at full effects, still when off; design, decision and manual QA docs updated.
- 2026-12-02 — Bloom garden frame: vines, flowers and grass fill free side margins on wide hub screens; petals (Day) or sparkles (Night) drift at full effects.
- 2026-12-02 — Bloom flower art: six sticker motifs (daisy, puff, star flower, eight-petal, leaf, tiling vine) themed by CSS variables; user approved.
- 2026-12-02 — Bloom swirl shader: pastel ribbons curl slowly around two drifting eddies at full effects, with still grain, pointer glow and tap rings; colours match the still image.
- 2026-12-02 — Bloom title and headings: outlined hand-drawn OmniDnD with a sparkle, sticker page headings, larger hand font; title sways only at full effects.
- 2026-12-02 — Bloom sticker controls: ink-outlined pill buttons and cards with a raised drop and press sink, thinner inside cards, solid spell rows, wider focus ring.
- 2026-12-02 — Bloom themes foundation: Bloom Day and Bloom Night in a Garden group, hand-drawn heading font, still pastel swirls with grain. Next: sticker controls.
- 2026-11-30 — Compendium Infusions tab: level, item and attunement per infusion; Replicate recipes and items link both ways; Find entry added.
- 2026-11-30 — Review fix: Verify findings now name the problem and the exact fix; Expertise on a feature-granted skill can be unticked again.
- 2026-11-30 — Review fix: skill breakdowns name each expertise source; View only gets a read-only Verify and shows item names instead of ids.
- 2026-11-29 — M51 T5: Checked both widths and three themes; added e2e for the Conditions tab and effect links, QA items, schema notes and decisions. M51 done.
- 2026-11-29 — M51 T4: Home Conditions and Effects on you list names open the same effect pages. Links only, no change to character state.
- 2026-11-29 — M51 T3: Effect names in spell cards, Compendium text and monster stat blocks are underlined and open the effect page in a sheet.
- 2026-11-29 — M51 T2: Conditions tab in the Compendium with tone chips and pages showing what it does, how it ends, and removers and causes.
- 2026-11-29 — M51 T1: 43 own-words effect entries (conditions, combat states, spell and class effects) added as a new status kind, with data checks.
- 2026-11-29 — Planned M51 conditions and effects (Compendium tab, linked names in text) and DM tools M52–M55 as later milestones.
- 2026-11-28 — DM tools research saved in DM_RESEARCH.md: existing tools, storage and speed checks, phases for TV-plus-phones table play. Not scheduled.
- 2026-11-26 — New character picks alignment from a 3×3 grid (law to chaos across, good to evil down); optional, can be cleared.
- 2026-11-26 — Q55 fixes: monster reader keeps lost actions, traits and form actions; private overrides fix the rest. Pack flags none. Leftovers in Q56.

- 2026-11-26 — User feedback: "Click to pin" in hover previews was plain text. Made it a button that pins the details; added an e2e check.
- 2026-11-26 — Verified M50 at both widths in Dark and Parchment: import errors, campaign books, full pack (about 1 s to first rows, smooth typing). Fixed two stale e2e checks.
- 2026-11-26 — Compendium gains a Monsters tab: challenge, type, size, book, legendary and NPC filters, challenge sort, stat block with books and lore, Add to encounter. Pages of 100 rows.
- 2026-11-26 — Built the monster pack (386 creatures, 22 left out for review) and load it from Settings; encounter search follows campaign books.
- 2026-11-26 — Closed monster validation with 289 blocking findings left for page-by-page review later (Q53); every indexed name has a stat block.
- 2026-11-25 — Added private monster review reports and matched all indexed stat blocks across four books. Required fields still need source review before T3 passes.
- 2026-11-25 — Parsed stat blocks, names and lore families from the four monster books; Monster Manual matches the SRD on 98.1% of fields read.
- 2026-11-25 — Extracted reading-order text from the four monster books into private files, with chapter ranges and about 960 expected names from their indexes.
- 2026-11-24 — Added viewing links for owned and benched characters, with signed-out viewing and controls to update or revoke the copy.
- 2026-11-24 — Added read-only character verification for saved stats, proficiencies, spell choices, resources, inventory and companions.
- 2026-11-23 — Verified reader updates, offline details, duplication and read-only permissions at both widths. Live account check pending.
- 2026-11-23 — Added shared feature descriptions and companion stat blocks with scaled attacks and expiry.
- 2026-11-23 — Added searchable shared inventory with container paths, individual charge counts and item details.
- 2026-11-23 — Added clickable spells, preparation labels and separate spell slot and Pact Magic pools to the party reader.
- 2026-11-23 — Added the party reader header, section links and compact Sheet with attack details.
- 2026-11-23 — Planned the compact party character viewer, clickable details, resource displays and verification.
- 2026-11-23 — Prepared the M46 hit, follow-up and effects mockup for review at both widths.
- 2026-11-23 — Checked creation cards at both widths and confirmed Artificer survives switching to Rolled locally and on Cloudflare.
- 2026-11-23 — Kept Back and Next visible in the wizard and made wizard progress and review easier to scan.
- 2026-11-23 — Added searchable race and background cards that keep the current selection visible.
- 2026-11-23 — Shared subclass cards across creation, Level up and To do, preserving Decide later.
- 2026-11-23 — Switched both creation modes to class cards with keyboard selection and optional guidance.
- 2026-11-23 — Added recognizable class silhouettes and subclass motifs shared by icons and portrait fallbacks.
- 2026-11-23 — Reviewed class silhouettes and mocked up class and subclass cards at both widths.
- 2026-11-23 — Added Homunculus creation, calculated stats, bonus-action commands and infusion cleanup.
- 2026-11-23 — Applied replica recipes to actual inventory items and restored base objects when their infusions end.
- 2026-11-23 — Added Guardian and Infiltrator Arcane Armor, Defensive Field and rest-based model changes.
- 2026-11-23 — Added Experimental Elixir brewing, use, effects and expiration for Alchemists.
- 2026-11-23 — Added Spell-Storing Item and Arcane Firearm through Features and the long-rest review.
- 2026-11-23 — Added Dedicated Weapon to Monk rests and derived Martial Arts weapon attacks from the equipped gear.
- 2026-11-23 — Added Divine Soul affinity, psionic spending and recovery, and Eldritch Knight and Arcane Trickster spell-school checks.
- 2026-11-23 — Tracked Bladesong bonuses and ending conditions, plus Champion’s expanded critical range on weapon rolls.
- 2026-11-23 — Added Wizard cantrip replacement and spellbook choices, plus Star Map’s slot-free Guiding Bolt in Spellbook.
- 2026-11-23 — Added Bard Magical Secrets, separate Mystic Arcanum castings and Wizard slot recovery during Short Rest.
- 2026-11-23 — Audited all classes, restored three subclasses and two spells, corrected class spell choices and resources, and recorded the remaining manual mechanics.
- 2026-11-22 — Audited Artificer and restored its spell list, cantrip swaps, focus reminders, tool expertise, Battle Ready and subclass resources.
- 2026-11-22 — Added Vortex Warp with an optional Strixhaven campaign source and verified Artificer preparation from level 5.
- 2026-11-22 — Put in… adds catalogue or custom contents directly to a magic container, including water by the liter and borrowed equipment.
- 2026-11-22 — Artificers can learn and replace infusions during Level up, see previously learned choices, and choose eligible common magic-item recipes.
- 2026-11-22 — Separated standard infusions from Replicate Magic Item recipes in the Artificer picker and rest review. Each recipe uses one known slot.
- 2026-11-22 — Level up offers prepared-spell picks separately from subclass grants. Battle Smith gains Warding Bond at level 5.
- 2026-11-22 — Compendium finds Rhythm-Maker’s Drum with straight, curly or omitted apostrophes and hyphens.
- 2026-11-22 — Added the Xanathar’s and Tasha’s magic-item catalogs with variants, book links, attunement, base gear and charges.
- 2026-11-22 — Added all three Tasha’s Amulets of the Devout with rarity, attunement and dawn recharge in Compendium.
- 2026-11-22 — Redesigned Compendium with verified equipment profiles, weapon tooltips, rarity colors, equipment artwork, feat icons, and layouts for all seven tabs.
- 2026-11-22 — Wrote the Compendium redesign proposal for equipment facts, item and feat art, rarity colors and all seven tabs.
- 2026-11-22 — Manage spells scrolls class, search and lists together while Undo and Done stay visible.
- 2026-11-22 — Widened the desktop spell review after a long rest and put selected and available spells side by side.
- 2026-11-22 — M41: added separate Tasha’s replica recipes, searchable known infusion picks, and force and psychic options for Resistant Armor.
- 2026-11-21 — Audited class and subclass coverage. Fixed Paladin and Cleric Channel Divinity, fighting styles, Land Druid terrain, and subclass spell picks.

- 2026-11-21 — M44 T7: Full browser suite passes at 375 px and 1440 px; M44 screens checked in dark, parchment and prism themes. M44 done.
- 2026-11-21 — M44 T6: Bag of Holding, Handy Haversack and Portable Hole show fill and Put in…; contents add no carried weight. Custom items take a unit.
- 2026-11-21 — M44 T5: Spellbook search, Filter and Sort share one row; filters open in a sheet or popover with removable chips; non-Level sorts show one flat list.
- 2026-11-21 — M44 T4: Details toggle only on wide screens with the side panel; an empty panel now shows a short hint.
- 2026-11-21 — M44 T3: Game Clock card hidden on Home and Explore by default; Settings "Show game clock" brings it back; time still runs.
- 2026-11-21 — M44 T2: More and the sidebar list main screens, a divider, then Journal, Reference and Settings, with labelled groups.
- 2026-11-21 — M44 T1: phone bar shows Home, Sheet, Spells, Inv, Combat and More; fits at 320 px; More lights up for its screens.
- 2026-11-21 — Bench: Move a character to a private, never-shared Bench to keep it out of every campaign; undoable; Find "archive".
- 2026-11-21 — Update banner: open apps check for new versions and offer Update now, so devices no longer stay on old builds.
- 2026-11-21 — M45 T5: browser checks at 375 and 1440 px cover tier and type filters, both themes, Plan this with Undo, and offline class, race, feat and spell pages.
- 2026-11-21 — M45 T4: "Plan this" in the character compendium adds entries to a new Journal Plans tab; logged, undoable, learns nothing.
- 2026-11-21 — M45 T3: Compendium details show class, subclass, race, background, feat, spell and item facts; inside a character the campaign's books are the default.
- 2026-11-21 — M45 T2: Compendium screen with kind tabs, search, tier/type/level filters kept in the link, sheet or side panel details; Find entry.
- 2026-11-21 — M45 T1: catalog helpers list and filter every class, subclass, race, background, feat, spell and item; equipment sorts by tier and type.
- 2026-11-19 — Fix: Share moved to a button on the campaign card; one Copy invite link replaces the two duplicate invite buttons.
- 2026-11-19 — Fix: Export asks to include history (with file sizes); backup banner removed from Campaigns; class icons replace the diamond for characters without a picture.
- 2026-11-19 — M43 T10 (part): added M43 manual QA list; automated checks pass at both widths. Live two-account join waits on the three new migrations.
- 2026-11-19 — M43 T9: New Profile screen and top-bar button with avatar. Upload or take a photo, cropped to 256 px; default mask. Party lists show pictures. New migration.
- 2026-11-19 — M43 T8: Signup asks for a display name with a live check; names are 3–24 characters and unique ignoring case. Accounts without a valid name get a required prompt. New migration.
- 2026-11-19 — M43 T7: Join as Player or DM; a taken seat locks DM. Party and campaign cards show who is DM, with Take DM seat and Step down. New migration.
- 2026-11-19 — M43 T6: Copy and Move to any campaign from Campaigns cards; Party screen gains Add my character. Warns about books the destination lacks; moving out removes the party copy.
- 2026-11-19 — M43 T5: Joining now ends at a Bring a character step (Copy, Move or New). Sharing lists your characters there; unticked ones move to a private copy. Requests attach no character.
- 2026-11-19 — M43 T4: Two-account tests rule out joining (no character uploads). Reproduced: sharing a campaign, or the owner's second device with same-ID samples, uploads every own character there unasked.
- 2026-11-19 — M43 T3: one save status (Synced, syncing soon, paused, not signed in) replaces Saved locally and the chip; Choose jumps to highlighted sync choices with both change times.
- 2026-11-19 — M43 T2: the Campaigns sample button makes a new campaign and character ID each time; stores start empty unless given files.
- 2026-11-19 — M43 T1: plain messages for email rate limits, wrong passwords and existing accounts; HOSTING.md records Confirm email off (D231) and how to confirm old accounts.
- 2026-11-19 — Planned M44 phone cleanup (bar, More order, clock, Details, spell filters, magic containers), M46 combat direction; Compendium is now M45; email confirmation off (D231).
- 2026-11-19 — Planned M43 (signup, unique names, profile and avatar, sync choices, join, copy or move, DM seat) and a Compendium.
- 2026-11-18 — Retry loading on the storage lock screen switches to a downloaded app update first; duplicate workspace Undo steps no longer lock the app.
- 2026-11-18 — Damaged workspace Undo history is dropped on load instead of locking the app; long rest backups and saves work again (D229).
- 2026-11-17 — Class armor and weapon proficiencies count on the sheet even when a blank build or import left them off (D228).
- 2026-11-17 — Saved feat spell and proficiency picks can be changed from a Saved choices list in To do, linked from each feature card (D220).
- 2026-11-18 — Added cannon and summon form choices, automatic upcasting, logged cannon actions and legacy conversion; corrected Ranger and Steel Defender template values.
- 2026-11-18 — Planned M42 creation cards and recognizable class icons; corrected Cloudflare hosting docs and recorded the friend's private-campaign Artificer reproduction details.
- 2026-11-17 — Desktop Sheet shows Combat Statistics first; phones and tablets keep their section order, with one set of controls at every width.
- 2026-11-17 — Fixed infusion-known eligibility and counts; local, reload and shared-sync checks retain Artificer. Friend-specific disappearance still needs campaign data and site URL.
- 2026-11-17 — M41: equipment infusion assignment after resting, computed bonuses, attunement, limits and Undo; Rolled preserves Artificer availability, with source guidance when hidden.
- 2026-11-17 — Fixed the join-request migration syntax; PostgreSQL now verifies the complete migration, retries, approval, decline and character permissions.
- 2026-11-17 — M40: campaign-ID approval, share links, existing-character copies and a separate party reader; private journals and matching starter IDs stay safe.
- 2026-11-17 — Saved proficiency changes now protect dependent expertise; change expertise first, then replace the skill. Reload and Undo keep both choices intact.
- 2026-11-17 — Fixed Steady Aim through Dash, reload and Undo; speed returns when the turn ends or a new turn starts.
- 2026-11-17 — Fixed multiclass ASI accounting and To do routing; feats consume one improvement across classes, with reload and Undo retained.
- 2026-11-11 — M27: six PHB subraces, Beast Master with Ranger companion Stats link, guidance and tests.
- 2026-11-12 — M28: nine PHB martial subclasses, maneuver, discipline and totem picks, subclass spellcasting for Eldritch Knight and Arcane Trickster.
- 2026-11-12 — M29: 18 PHB caster subclasses (Valor, six domains, Moon, Wild Magic, two patrons, seven schools) with Channel Divinity and Wild Shape links.
- 2026-11-12 — M30: 39 PHB spells missing from the SRD in own words; Hex shows its 1d6 necrotic rider, Hunter’s Mark summary names its 1d6.
- 2026-11-12 — M31: Custom Lineage, 7 feats, 7 maneuvers, 2 metamagic, 8 invocations, Pact of the Talisman, Primal Companion with three beasts.
- 2026-11-12 — M32: 20 Tasha’s spells incl. ten Summon spells with stat templates, Stats link and spell-attack-based companion attacks.
- 2026-11-12 — M33: 12 Tasha’s subclasses (Beast to Astral Self) with shared Ki, Channel Divinity, Wild Shape and Bardic Inspiration pools.
- 2026-11-12 — M34: 11 more Tasha’s subclasses (Glory to Order of Scribes) with Channel Divinity and sorcery-point links.
- 2026-11-12 — M35: 12 Xanathar’s racial feats and 14 warlock invocations; picker finds invocations by prefix.
- 2026-11-12 — M36: 89 Xanathar’s spells (cantrips to 9th level) in own words with classes, damage and upcast.
- 2026-11-12 — M37: 13 Xanathar’s subclasses (barbarian, bard, cleric, fighter, monk) with features and guidance.
- 2026-11-12 — M38: 13 Xanathar’s subclasses (paladin, ranger, rogue, sorcerer, warlock) with features and guidance.
- 2026-11-12 — Rules audit: corrected about 80 PHB, Tasha’s and Xanathar’s summaries, uses and saves against the 2014 books.
- 2026-11-12 — Companion icons: name-based picture on companion cards and encounter rows, paw print fallback.
- 2026-11-13 — Delete campaign: button on each campaign card removes it with its characters; blocked while shared; undoable.
- 2026-11-13 — Planned M39 Themes: Midnight, Prism, Tidewater and 10 D&D place themes; effects full on desktop, lite on phones.
- 2026-11-13 — M39.1 Theme foundation: theme registry, per-theme CSS files, contrast test, browser bar colour, Theme effects setting (Auto/Full/Off).
- 2026-11-13 — Theme picker: preview cards grouped by kind, each painted in its own colours; Find entry for themes.
- 2026-11-13 — Midnight theme: true black, system colours and fonts, rounder corners, no effects.
- 2026-11-13 — Title and background framework: ThemeTitle, AmbientLayer at full level only, pause on hidden tab, still-page e2e check.
- 2026-11-13 — M39 task 5: Prism glass theme with frosted bars, colour light background, sweeping title and mouse sheen on computers.
- 2026-11-13 — M39 task 6: Tidewater sea-glass theme, rolling wave in the title, drifting pool light, tap ripple on phones and computers.
- 2026-11-13 — Fire, Nine Hells and Icewind Dale themes: burning, hellfire and frost titles; embers, ash and snow on computers.
- 2026-11-13 — Feywild, Shadowfell and Underdark themes: shimmering, shadowed and faerzress-lit titles; motes, wisps and spores on computers.
- 2026-11-13 — Astral Sea, Mechanus, Barovia and Mount Celestia themes; Mount Celestia is the second light theme.
- 2026-11-13 — Gate: all 15 themes checked on Sheet, Spells and Combat at 375 and 1440 px; phones still, computers 60 fps; manual QA list added.
- 2026-11-13 — GPU backgrounds: Tidewater pool light with tap rings and Prism ribbed glass on computers; Tidewater title gets rolling waves.
- 2026-11-13 — Theme effects Full now overrides the system reduced motion setting; Settings explains why Auto effects are still.
- 2026-11-13 — GPU backgrounds for the ten D&D place themes: moving scenes that follow the mouse and answer clicks; plain themes stay still.
- 2026-11-13 — Hid Prism and the ten D&D place themes until reworked; picker offers System, Dark, Parchment, Midnight and Tidewater.
- 2026-11-13 — Auto theme effects now move on every computer, even with Windows animations off; Off and Always reduce motion still stop them.
- 2026-11-13 — New devices start on the Dark theme instead of System; saved hidden themes also fall back to Dark.
- 2026-11-14 — Passive numbers: Dwarven Toughness and Draconic Resilience HP, Draconic AC, auras, initiative and speed features, Defense style, save proficiencies.
- 2026-11-14 — Ability score improvement says when feats are off for the campaign and links to Campaign settings.
- 2026-11-14 — Number fields block letters and stray signs on input, so ability scores and level stay numeric.
- 2026-11-14 — Tasha's custom origin moves each racial increase to a different ability, on the sheet and when creating a character.
- 2026-11-17 — Divine Strike shows on weapon attacks; Potent Spellcasting and Empowered Evocation add their bonus to spell damage notes (D219).
- 2026-11-17 — Dual Wielder adds +1 AC with two melee weapons equipped and no shield; Soul of Artifice adds +1 to saves per attuned item.
- 2026-11-17 — Danger Sense, Evasion, Feral Instinct and Reliable Talent show reminders on the sheet; Aura of Courage lists and warns on frightened.
- 2026-11-17 — Healer and Inspiring Leader get Use buttons: Healer shows d6 + 4 and warns without a kit; Inspiring Leader gives you temp HP (D218).
- 2026-11-17 — Ritual Caster asks for two level 1 rituals in To do; the Spellbook casts them only as rituals (D217).
- 2026-11-17 — Fighting Initiate, Eldritch Adept and Elemental Adept ask for their pick in To do; Elemental Adept notes spell damage (D216).
- 2026-11-17 — Prodigy and Skill Expert ask for their skill, tool, language and expertise picks in To do.
- 2026-11-17 — Favored Foe, Steady Aim, Harness Divine Power and Quickened Healing work from Use buttons when Tasha optional features are on (D215).
- 2026-11-17 — Great Weapon Master and Sharpshooter show the -5/+10 to-hit and damage on eligible proficient weapons in Combat (D214).
- 2026-11-17 — Artificer attunement limit rises to 4, 5 and 6 at levels 10, 14 and 18; Inventory and the attunement check use it.
- 2026-11-17 — Draconic ancestry pick for Dragonborn and Draconic Sorcerer: resistance, Breath Weapon DC and dice, Elemental Affinity bonus (D213).
- 2026-11-17 — Savage Attacks and Brutal Critical show extra crit dice on melee weapons; Relentless Endurance button stands you up at 1 HP (D212).
- 2026-11-17 — Sorcerer Flexible Casting: turn slots into sorcery points and back from Spells or the Combat bonus tab; created slots fade on a long rest (D211).
- 2026-11-17 — Divine Smite and Eldritch Smite spend a slot from Combat; Improved Divine Smite adds 1d8 radiant to melee rows (D210).
- 2026-11-17 — Extra Attack count tracked in Combat; follow-up attacks and grapple/shove skip confirm; Action Surge resets the action (D209).
- 2026-11-16 — Race and subclass proficiencies derived; Skill Versatility, Blessings of Knowledge and similar picks made in To do (D208).
- 2026-11-16 — Feat and racial spells: pick in To do, cast free once per rest from Spellbook and Combat, own DC and ability (D207).
- 2026-11-16 — Tasha fighting styles offered per class when optional class features are on; Oathbreaker paladin oath added under the DMG book (D206).
- 2026-11-16 — Character import moved from All campaigns to Settings as "Import character"; Home keeps per-character Export (D205).
- 2026-11-16 — Domain, oath and other subclass spells are always prepared, marked "Always", castable, and free of prepared or known limits (D204).
- 2026-11-16 — Midnight theme title uses the Cinzel lettering of Dark and Parchment; Midnight headings keep the phone font.
- 2026-11-16 — Manage spells hides spell-type editing in a closed "Change spell types (optional)" section with a plain explanation (D203).
- 2026-11-16 — Fixed "Saved data is invalid: changedAt" after party sync: server times are stored in the app's format, and saves already affected load again.
- 2026-11-16 — Campaigns can use only some parts of Xanathar's or Tasha's; books and parts are add-only after creation (D202).
- 2026-11-16 — Skills take one line each with proficiency marks; sheet gets section buttons (All, Basics, Skills, Proficiencies, Combat, Spells), remembered per device.
- 2026-11-16 — New character page offers Try the sample character: a fresh Fool copy in the current campaign; hidden in shared campaigns.
- 2026-11-11 — M26 verify fixes: Steel Defender Stats on Features and Combat, phone spell rows keep names, sign-in card single frame.
- 2026-11-11 — M26 task 10: Gate. Manual QA list added; full e2e rerun, tour step test fixed.
- 2026-11-11 — M26 task 9: Stats button beside Use and Cast for summons; opens the companion or a pre-filled add form.
- 2026-11-11 — M26 task 8: All PHB backgrounds, variants and Custom; creation asks for their skills, languages and tools.
- 2026-11-11 — M26 task 7: M26-7: bolder field labels and headings; subclass choice is icon cards with pitch and difficulty; DESIGN.md updated.
- 2026-11-11 — M26 task 6: M26-6: cautions use warn colour, a triangle icon and bolder text; blocking level-up errors use danger.
- 2026-11-11 — M26 task 5: M26-5: sign-in card on Campaigns when signed out (sync builds only), hideable; welcome tour points at it.
- 2026-11-11 — M26 task 4: M26-4: new devices start empty; Campaigns offers a Try the sample character button.
- 2026-11-11 — M26 task 3: Pending spell picks open Manage spells on just that pick; Show all brings back the rest.
- 2026-11-11 — M26 task 2: Alignment list says True Neutral; old Neutral shows as True Neutral.
- 2026-11-11 — M26 task 1: Backspace clears Level while typing; Enter moves between ability scores and HP rolls.
- 2026-11-11 — Plan: M26 friend-testing fixes (inputs, True Neutral, spell Pending, no sample character, sign-up card, cautions, headings, PHB backgrounds, summon Stats button); Q41–Q43.
- 2026-11-10 — Performance: screens load on first visit; app, library and reference data ship as separate cached files. Main file 3 MB to 285 kB.
- 2026-11-09 — M25 done: DM overview table with sort and column picker, DM tutorial tips, Find synonym, e2e at 375 and 1440 px; QA list added.
- 2026-11-09 — M24 gate: sharing, party sync, view-only and non-member checks covered by tests; QA list added. Run the migration in Supabase.
- 2026-11-09 — M24 tasks 6–7: party view with a card per character, "Party" link on shared campaign cards, party tutorial tips, Find synonym.
- M24 task 5: party characters are view only (commands, undo, delete blocked in the engine); banner with Duplicate to play; Duplicate makes an own copy.
- M24 tasks 3–4: Party section in Campaign settings, /join/CODE page, party sync both ways with read-only copies, live updates, Find entry.
- M24 task 2: party tables, row-level security, one DM, hashed 7-day invites, join and member functions, party names readable; schema tests and a throwaway-project check script.
- M24 task 1: DM or player role asked for new campaigns, who-plays asked for new characters; Settings switch and Don't ask again; old campaigns count as Player; e2e added.
- M23 gate: tests, typecheck, lint and e2e pass (every tour target exists at both widths); manual QA added. M23 done.
- M23 task 4: Screen tips on first visit to Combat, Spells and Inventory, following the Show screen tips switch; Rest and level-up have no screen, so no tip; e2e added.
- M23 task 3: Character tour (HUD, menus, To do, History and Undo, Sheet Edit) starts on first character visit; e2e added.
- M23 task 2: Welcome tour on first campaign-list visit, Settings → Tutorial (tips switch, Replay, Reset tips), Find entry; e2e added; other specs skip the tour.
- M23 task 1: tour engine (spotlight, card, Back/Next/Skip, keyboard, device-only progress in localStorage); no chapters yet; unit tests added.
- M22 gate: tests, typecheck, lint and e2e pass; manual QA added. M22 done.
- M22 task 7: edits to different fields on two devices merge automatically using event patches; same-field edits still ask; D177.
- M22 task 6: top-bar sync chip (Synced, Syncing, Offline, Sync problem, Needs your choice) on hub and character screens; opens Settings.
- M22 task 5: automatic sync on sign-in, open, tab return, network return and after edits, with retries; one tab syncs; D176 replaces D124.
- M22 task 4: Delete account in Settings → Account (type DELETE); a database function removes cloud data, device copies stay.
- M22 task 3: Forgot password and Change password in Settings → Account, plus a /reset-password page for the emailed link.
- M22 tasks 1–2: profiles table with owner-only access, and a display name field in Settings → Account; unit tests added.
- Plan: Q39 answered (D175); the DM cannot change players' characters either. No open plan questions.
- Plan: user answered Q32–Q38 (D168–D174); party characters are view only with Duplicate; M25 is the overview only; Q39 open.
- Plan: M22 accounts finished, M23 tutorial, M24 roles and shared campaigns, M25 DM tools written in PLAN.md; open questions Q32–Q38.
- Testing fix: Find now matches edit, fix, override and correct to Sheet, where the Edit button fixes numbers and build choices.
- Testing fix: spell names in level-up picks and Manage spells open the spell card (hover or focus on desktop, tap on phones); Escape closes only the card.
- Testing fix: skipped spell picks show as Pending buttons on Spells (cantrips under Cantrips, others under the first level) and open Manage; e2e added.
- Testing fix: Parchment theme toned down (less glare, darker text colors); Theme options in Settings show Monitor, Moon and Sun icons.
- M21 gate: Jump, Print, Shatter, Long rest and a map tool each reachable from the Dashboard in two steps; manual QA added. M21 done.
- M21 task 4: Related rows on Skills, Movement and body, and the cast sheet; links only suggest and move nowhere on their own; e2e added.
- M21 task 3: Find search icon in the character toolbar and hub header, Ctrl/Cmd+K and / open it; results jump to the section and flash it.
- M21 task 2: places registry lists every screen, section and rest action for Find; a test fails if a nav route has no entry; AGENTS rule added.
- M21 task 1: pure Find search index ranks titles, synonyms and details, groups results and caps each group; unit tests added.
- M20 gate: e2e finds a free web map maker with AI hidden and opens-in-new-tab links; check:tools script and Credits thanks added; manual QA written.
- M20: Reference > Tools page groups tools by goal with free only, platform, hide AI and search; cards open in a new tab.
- M20: 61 tools written in own words across 10 objectives, duplicates merged; other-system entries marked not supported.
- M20: tools data schema, loader and test for duplicate ids and urls; one seed entry.
- M19 gate: cast sheet shows material cover or warning and never blocks; e2e with Fool flute, no flute and Wizard Identify; manual QA written.
- M19: engine reads spell materials (none, plain, costly, consumed) and checks carried focus by class or component pouch. Infusion items skipped, no data.
- M19: Reference quick tables for travel pace, forced march and falling, in own words, with e2e.
- M19: Explore "Movement and body" panel with jump, lift, breath, food, climb and swim chips and breakdowns; e2e at phone and desktop.
- M19: engine body numbers (jumps, lift, breath, food, climb, swim) with Remarkable Athlete, Jump spell, Athlete feat and Step of the Wind note.
- Planned M19 (physical checks, spell components), M20 (tools directory) and M21 (Find, Related links) as concrete task lists.
- Review: draft Start over and safe restore; print page toggles, missing-character guard, PDF title; new gate e2e (suggested scores, subclass via To do); stale Explore test fixed.
- M18: Print view at /characters/:id/print with light paper styles, page breaks and a Print / Save as PDF button; e2e checks it; manual QA written.
- M17 gate: New character draft survives reload (per tab); e2e covers beginner Wizard, expert one-page build and reload; manual QA written.
- M17 task 11: To do list with HUD badge and Home banner; resolveChoices command settles subclass, ability increase, class picks and expertise; spells open the Spellbook.
- M17 task 10: pure pendingChoices lists open subclass, ASI, class picks, expertise and spell choices; prepared spells optional. Next: To do UI.
- M17 task 8: Suggested scores button, Recommended tags with a reason on class skills and spells, and Good together notes, in both modes.
- M17 task 9: starting above level 1 now asks for subclass and ability increase or feat at each level; skipped choices wait for the To do list.
- M17 task 7: Race, class and background show a guide card (pitch, difficulty, strengths, weaknesses) and a Compare list, in both modes; hints can be switched off.
- M17 task 6: New character has a Step by step mode (Name to Review) beside One page; each step checks itself, entries survive switching.
- M17 task 5: Settings gets New characters (Step by step or One page) and Beginner hints, saved on this device.
- 2026-11-08 — M17: engine suggestions: suggested ability spread (fits standard array and point buy), skill tags, starter-spell reasons and synergy notes; nothing auto-applied.
- 2026-11-08 — M17: guidance data for all 13 classes, 21 subclasses, 13 races and 2 backgrounds in our own words; a test fails if any entry is missing.
- 2026-11-08 — M17: guidance data for all 13 classes, 21 subclasses, 13 races and 2 backgrounds in our own words; a test fails if any entry is missing.
- 2026-11-08 — Planned M17 (newbie-friendly creation, level-up to-do list, guidance for every class) and M18 (print and PDF). M14 status fixed to done.
- 2026-11-08 — M16 gate: all checks and e2e pass at both widths; Playwright now pins dark mode; M16 manual QA list added. Milestone done.
- 2026-11-08 — M16: rules review. Q4, Q21, Q22, Q23, Q29 answered (D150–D153); instant-death DM-review note removed. Other defaults stay open.
- 2026-11-08 — M16: portrait upload in Edit character: picture is cropped and shrunk to a small JPEG, shown on sheet, HUD and campaign list; icon is default.
- 2026-11-08 — M16: Journal text shows bold, italic, lists, headings, quotes and web links; typed HTML stays plain text. Saved text unchanged.
- 2026-11-08 — M16: Reference search hides books a campaign does not use (PHB always shows) and lists Xanathar and Tasha entries with their book.
- 2026-11-08 — M16: first Xanathar and Tasha content, own words: 5 subclasses, 8 spells, 11 feats. Artificer subclasses already existed; no new races in either book.
- 2026-11-08 — M16: backups in Settings. Export all data to one file, restore from a file or recovery point with preview, reminder after 14 days.
- 2026-11-08 — M16: Parchment light theme and Theme picker in Settings (System, Dark, Parchment); System follows the device; choice stored on this device.
- 2026-11-08 — M16: optional dice roller. Settings switch (device only), dice tray with history, Roll buttons on attacks, saves and skills; nothing is applied for you.
- 2026-11-08 — M15: gate passed. Three-round fight with The Fool, a companion and three goblins at phone and desktop width; Undo and reload work.
- 2026-11-08 — M15: tracker UI in Combat: initiative rows, damage, heal, conditions, defeated, statblock, add combatants; 0 HP and concentration only warn.
- 2026-11-08 — M15: tracker engine. One encounter per character with order, rounds, groups, damage, defeated marks and Next turn driving effect timers; all undoable.
- 2026-11-07 — M14: gate passed. Fighter 2 / Wizard 3, Warlock / Sorcerer and all 13 classes to level 5 build and undo; guided create survives reload.
- 2026-11-07 — M14: guided new-character builder with a class start table: skills, kit choices, instruments and spells; blank create stays as the default.
- 2026-11-07 — M14: owner-derived companion templates for Ranger beasts, Steel Defender, Eldritch Cannon and Find Familiar forms; ranger HP is the higher of normal or 4 x level.
- 2026-11-07 — M14: Artificer class, four specialists, sixteen infusions as picks, round-up slots, prepared count, multiclass rule and spell list
- 2026-11-07 — M14: Tasha optional class features by level, seven fighting styles, custom origin command and sheet section, conflicts listed when off

- 2026-11-07 — M14: All 42 PHB feats added in own words; ability, save, skill, armor, initiative, speed and HP effects apply when taken at level-up.
- 2026-11-07 — M14: Bard, Cleric, Druid, Sorcerer, Warlock, Wizard checked at levels 1–20: slots, Pact Magic, Sorcery Points, Channel Divinity, Mystic Arcanum pools.
- 2026-11-07 — M14: Barbarian, Fighter, Monk, Paladin, Ranger, Rogue checked at levels 1–20: scaling dice and bonuses, pools, Unarmored Defense AC, half-caster slots.
- 2026-11-07 — M14: Level up now offers new class, subclass, ability score improvement or feat, and spells in one undoable step. Class picks arrive with tasks 6–7.
- 2026-11-07 — M14: `levelUp` can add the new cantrips and spells a class table allows, Wizard spellbook copies, and one known-caster swap; prepared counts follow the level.
- 2026-11-07 — M14: `levelUp` takes subclass, ASI (cap 20) or feat, expertise and picked option features in one undoable step. Next: spells on level-up.
- 2026-11-07 — M14: `levelUp` can add a new class when multiclassing is on: 13+ minimums checked, proficiencies and skill/instrument pick granted. Next: level choices.
- 2026-11-07 — M14: 334 SRD creatures imported into `data/srd/creatures.json`; Reference search shows statblocks. Next: multiclass engine.
- 2026-11-07 — M12 and M13 verified. Planned M14–M16 task lists; tracker scope and Artificer subclasses added as open questions. Next: SRD creature import.
- 2026-11-07 — M12 review fix: companions can be edited (attacks, uses, abilities, traits, notes); strict number entry; initiative box refreshes on Undo.
- 2026-11-06 — M13 complete: quick tables added; search and tables pass at 375 and 1440 px; manual QA listed. Next: M14.
- 2026-11-06 — M13 rules search: Reference page searches conditions, spells, items, features, classes and races by name; conditions show SRD text.
- 2026-11-06 — M12 gate: Journal and Companions pass at 375 and 1440 px with Undo and reload; manual QA listed. Next: M13.
- 2026-11-06 — M12 Companions UI: screen with HP, conditions, uses, initiative and commanding that spends your turn economy; Mastiff and horse templates; sidekick option deferred (Q30).
- 2026-11-06 — M12 Companions engine: definitions, owner-derived stats, own HP, conditions and uses, commanding, timed expiry, undo and export checks; SRD creature import deferred (D130).
- 2026-11-06 — Journal review fixes: "&" title, local session date, 44 px quest checkbox, DATA.md schema; Markdown shown unformatted (D129).
- 2026-11-06 — M12 Journal UI: responsive narrative, markdown notes, quests, NPCs, locations and session logs with live Undo and persistence.
- 2026-11-06 — M12 Journal engine: narrative traits, notes, quests, NPCs, locations and session notes with validation, persistence and exact Undo.
- 2026-11-06 — M11 complete: books and optional rules verified at phone and desktop width, exact Undo, reload; manual QA listed. Next: M12.
- 2026-11-06 — M11 rules in play: rest length variants, variant encumbrance speed and reminders, encumbrance Off, self-drunk potions as bonus action.
- 2026-11-06 — M11 settings: book and optional-rule checkboxes, encumbrance and rest choices; untouched rules are not written.
- 2026-11-06 — M11 engine: campaigns save books and optional rules; removing a book keeps its choices and warns which ones; PHB stays on.
- 2026-11-06 — M10 complete: effect with condition and AC bonus checked at phone and desktop width, exact Undo, reload; manual QA listed. Next: M11.
- 2026-11-06 — M10 conditions: roll reminders for conditions and exhaustion, save tags, condition details in own words, exhaustion levels listed.
- 2026-11-06 — M10 effect editor: add or edit effects with timing, conditions, bonuses and damage defenses; Sheet and damage pad show effect defenses.
- 2026-11-06 — M10 engine: effects end at your next turn's start/end or at a rest, carry damage defenses, and can be edited; concentration survives a triggered end.
- 2026-11-06 — MA complete: guest builds unchanged and free of account code; sync verified with an in-memory cloud; HOSTING.md lists the steps to go online. Next: M10.
- 2026-11-06 — Sign-in: Settings shows an Account section only in builds with a provider; email sign-in, Sync now, conflict choices. Guest builds omit the code. Next: MA Gate.
- 2026-11-06 — Two-way sync engine: uploads, downloads and deletions per campaign/character with revision checks; conflicts wait for a choice. Tested with an in-memory cloud. Next: sign-in.
- 2026-11-06 — Account database schema: one row per campaign or character, server revisions, owner-only access, no hard deletes. Static test checks the rules. Next: sign-in.
- 2026-11-06 — Sync-ready storage: each campaign and character gets a change stamp and deletion marker; older saves back-fill on load. No visible change. Next: database schema.
- 2026-11-06 — M9 complete: a non-Fool fighter checks AC, feature uses, Home, offline reload and exact Undo. All SRD classes now track common limited uses. Next: MA.
- 2026-11-06 — Features screen: origin groups, activation, uses with pips, Use, favorites. No toggles yet; no feature defines one (Q25). Next: M9 Gate.
- 2026-11-06 — Custom items: create, edit and delete per-character items; weapons/armor copy a base item's stats and proficiency; travel with export. Next: Features screen.
- 2026-11-06 — Consumables: potions heal by entered roll, spend the action in combat, ally-given potions revive; shared Inventory and Combat Items controls. Next: custom items.
- 2026-11-06 — M9 charges: SRD magic items, charge counters, dawn/rest recharge prompts with entered rolls, exact Undo. Consumables next.
- 2026-11-06 — M9 attunement: record bonds with limits, manual rest reminders and exact Undo. Paused for user review; charges next.
- 2026-11-06 — M9 currency and weight: adjust actual coins with previews and Undo; show bundles, unknown weights and computed capacity. Next: attunement and charges.
- 2026-11-06 — M9 imports: reject incomplete item state without changing saved data; valid legacy records retain edits and Undo. Next: currency and weight.
- 2026-11-06 — M9 catalogue: add separate items, edit counts/notes/locations and confirm removal with retained contents and exact Undo. Next: import validation, currency and weight.
- 2026-11-05 — M9 Inventory: independent quantities, equipment and container groups sync AC/attacks, warnings and exact Undo across reloads. Next: catalogue items and notes.
- 2026-11-05 — M9 started: planned inventory, portable custom items, charges, consumables and Features as separate tasks. Next: quantities, equipment and container groups.
- 2026-11-05 — M8 complete: Phase 1 covers combat, offline play, backups, Reset and Undo. Manual device/session checks documented. Next: M9 Inventory and Features.
- 2026-11-05 — M8 Reset: preview and confirm resource recovery, with prior-workspace backup, exact Undo and retained belongings/time. Next: Phase 1 gate.
- 2026-11-05 — M8 backups: retain ten whole-workspace recovery points before imports/reset and after long rests; failed saves preserve Retry snapshots. Next: Settings Reset.
- 2026-11-05 — M8 controls: preferences visibly pause while saving; Phase 1 entry points and standard actions support commands and Undo. Next: automatic backups.
- 2026-11-05 — M8 accessibility: keypad activation, desktop Escape, focus rings and readable state labels pass keyboard and contrast checks. Next: dead-button review.
- 2026-11-05 — M8 PWA: installation, offline routes, commands and Undo work locally; updates preserve open drafts. Next: keyboard and contrast.
- 2026-11-05 — M8 acceptance: fresh Fool runs through combat, reactions, rests, reloads and Undo with all five screens synchronized. Next: PWA and offline use.
- 2026-11-05 — M7 complete: Exploration reuses clock, casting, effects and Sheet checks; rituals, expiry and Undo share saved state. Next: M8 hardening.
- 2026-11-05 — M7 level-up: review class, HP, Hit Dice and resource changes; milestone and XP prompts respect recorded advancement, warnings and Undo. Next: Exploration.
- 2026-11-04 — M7 ability entry: rolled, array and point-buy edits separate bases from bonuses; previews and Undo preserve current resources. Next: minimal level-up.
- 2026-11-04 — M7 Sheet Edit: staged choices and noted overrides save, reset and undo across screens; resource corrections keep normal spending. Next: ability entry.
- 2026-11-04 — Shared character status/history row leaves more phone space; one Undo follows character and workspace changes. Next: Sheet Edit mode and overrides.
- 2026-11-04 — Shortened docs, deferred D80 review and planned M12 companions. Next: shared character status/log row with one Undo.

- 2026-11-04 — M7 Sheet: identity, Inspiration, calculated stats, defenses and accessible breakdowns are live. Next: Edit mode and noted overrides.
- 2026-11-04 — M6 complete: manual clock, expiry, rest recovery and Undo work together; oversized HUD editors now scroll. Next: M7 Sheet sections.
- 2026-11-04 — M6 Dashboard: live resources, favorites, conditions and history replace fixtures; layout and focus fixes landed. Next: manual clock and gate.
- 2026-11-03 — M6 rest clock: rest durations, midnight crossing, expiry and exact Undo verified. Next: live Dashboard.
- 2026-11-03 — M6 Long Rest: full recovery preview, interval warnings and optional prepared-spell review are live; focus is fixed. Next: rest clock verification.
- 2026-11-03 — M6 Short Rest: Hit Dice drafts, Song of Rest and recovery previews are live; mixed-die focus is fixed. Next: Long Rest.
- 2026-11-03 — M5 complete: End Combat settles time, expires due effects and preserves surviving state with Undo. Next: M6 Short Rest.
- 2026-11-03 — M5 effects/log: saved countdowns, source endings and complete history with Undo are live; focus and touch targets improved. Next: End Combat.
- 2026-11-03 — M5 bonus-action spells: 2014 restrictions work in both orders; default filtering follows available choices. Next: effect countdowns and history.
- 2026-11-03 — M5 reactions: off-turn actions share one reaction pool with warnings and Undo; final-use focus is fixed. Next: bonus-action-spell rule.
- 2026-11-03 — M5 HP/saves: damage, healing, concentration checks and death saves are live; Q21 remains open. Next: reactions.
- 2026-11-03 — M5 actions: equipped weapons, standard actions, class spells and owned features are live; self Invisibility ends appropriately. Next: HP and saves.
- 2026-11-03 — M5 turn controls: Start/End Turn, economy corrections and movement use saved state and game time. Next: action tabs and attacks.
- 2026-11-03 — M5 combat start: saved combat status and rounds replace fixtures; initiative remains a reference, with refresh and Undo. Next: turn controls.
- 2026-11-03 — M4 complete: spell management supports class limits, preparation, replacement, retained conflicts and tags without changing play state. Next: M5 combat start.
- 2026-11-03 — M4 filters/favorites: search and filters use live metadata; saved stars retain useful focus through removal. Next: spell management.
- 2026-11-03 — M4 casting: shared flows handle slots, rituals, healing and class modifiers with clear warnings and retained choices. Next: filters and favorites.
- 2026-11-02 — M4 previews: class-specific metadata and slot availability stay live; phone focus and high-level touch targets improved. Next: casting and rituals.
- 2026-11-02 — M4 groups/slots: selected spells, casting stats and slot controls share saved state and Undo. Unsupported associations remain explicit. Next: previews.
- 2026-11-02 — M3 complete: Settings saves automation and motion preferences, respects system motion and shares character transfer controls. Reset scope remains Q20. Next: Spellbook.
- 2026-11-02 — M3 Reference: 2014 links, shared bookmarks and Credits are live; removal focus is fixed. Next: Settings.
- 2026-11-02 — M3 Campaign Setup: saved rules guide creation while existing HP entries remain preserved; management Undo handles older levels. Next: Reference.
- 2026-11-02 — M3 hub: saved campaigns, character creation, copies, deletion and JSON transfer are live with previews and management Undo. Next: Campaign Setup.
- 2026-11-02 — M3 persistence: local saves, validation, Retry, durable Undo and stale-window protection preserve characters and history. Next: live hub and management.
- 2026-11-02 — M3 HUD: saved characters drive stats, adjustments, conditions, effects, warnings and Undo; other screen bodies remain previews. Next: persistence.
- 2026-11-02 — M3 routes: all destinations now resolve, including Companions, Credits and future-phase notices. Next: live HUD and shared state.
- 2026-11-02 — M3 layouts: collapsible details, sidebar, tablet drawer and phone navigation share readable workspaces and return focus. Next: routes and placeholders.
- 2026-11-02 — Change tracking: timestamped plain-language changelog and per-task commits join the workflow; initial project history committed. Next: M3 layouts.
- 2026-11-02 — M2 complete: the full Fool acceptance sequence passes in one session; rest previews and save choices await UI. Next: M3 layouts.
- 2026-11-02 — M2 expected values: Fool calculations, Song of Rest and minimal level-up match the fixture; XP visibility awaits UI. Next: acceptance scenario.
- 2026-11-02 — M2 commands: spells, combat, HP, effects, time, rests, corrections and minimal level-up are undoable. Next: expected values and acceptance.
- 2026-11-02 — M2 command runner: checks, explicit overrides, validated changes, saved history and linear Undo are ready. Next: commands.
- 2026-11-02 — M2 calculations: character stats, resources, attacks and spellcasting include explanation parts; exhaustion and movement conditions apply. Next: command runner.
- 2026-11-02 — M2 Fool content: required references, original summaries and mechanics now merge into a validated registry; all fixture references resolve. Next: calculations.
- 2026-11-02 — M2 SRD import: pinned 2014 data maps into local references; missing Fool entries identified. Next: original summaries and mechanics.
- 2026-11-02 — M2 seed: campaign #273, Fool build and current state validate together; features derive from references. Next: SRD import.
- 2026-11-02 — M2 schemas: campaign, character and reference shapes validate; the game clock uses seconds. Next: seed fixture.
- 2026-11-02 — M1 signed off by the user; M2 started. Next: types and schemas.
- 2026-11-01 — Campaign HP floor added for low rolls; a stale development page was resolved by restarting the server. Next: M1 sign-off.
- 2026-11-01 — M1 review: campaign hub, setup and creation frames added; resources and spell states clarified; turn order removed. Next: user sign-off.
- 2026-11-01 — M1 frames: responsive Combat, Spellbook and Dashboard use fixtures, shared components and reduced motion; actions remain previews. Next: user sign-off.
- 2026-11-01 — M0 complete: app foundation, styling tokens, local fonts and project checks are ready. Next: mobile Combat frame.
- 2026-11-01 — Docs aligned with Fool data, campaign rules, public content limits and locked HP entries. Next: project setup.
- 2026-11-01 — Planning documents created for scope, design, data, decisions, progress and acceptance. Next: project setup.
