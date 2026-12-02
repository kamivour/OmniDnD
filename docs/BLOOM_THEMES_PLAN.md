# Bloom themes plan (side task, later)

Asked for on 2026-12-02. The user wants two soft, lively, hand-drawn garden themes:
- **Bloom Day:** sunny and warm.
- **Bloom Night:** gloomy, but in a pretty way.

The reference is a pastel product page the user shared as screenshots. We copy the *feel*: pastel swirls, chunky handwritten headings, outlined "sticker" buttons and cards, and a flower-and-vine frame. We copy none of its art, names or layout. Every flower is drawn new for OmniDnD.

**Status:** planned only. Build it when the user says so, as its own side task between milestones. It builds on M39 (see [PLAN.md](PLAN.md#m39--themes)).

## What makes the reference look the way it does

| Element | Reference | Ours |
|---|---|---|
| Background | Big blurred pastel swirls with a fine grain | Static gradients and grain at lite and off. A slow swirl shader at full |
| Headings | Rounded handwritten font with a thick outline and a small drop shadow | Same idea, own font choice. Headings and the title only, never numbers |
| Buttons | Pills with a 2 px dark outline and a small raised shadow. The main action is filled purple | Theme CSS on `.rounded-btn`; no component changes |
| Cards | Big radius (about 24 px), 2 px outline, solid fill | Theme CSS on `.rounded-card`. Cards stay solid so data stays readable |
| Frame | Vines with flowers up both sides, grass and flowers along the bottom | Desktop-only decoration in the side margins. Hidden on phones |
| Ambient | Drifting petals by day, small "+" sparkles by night | One CSS piece layer at full, like Feywild's motes |

## Palettes (starting points; the contrast test decides the final values)

Outlines use an "ink" colour: dark plum by day, pale lilac by night. This is what gives the sticker look.

| Token | Bloom Day | Bloom Night |
|---|---|---|
| `--omni-bg` | `#fdf6e9` cream | `#241a33` deep plum |
| `--omni-surface` | `#fffbf3` | `#2e2240` |
| `--omni-surface-2` | `#f6ecdc` | `#3a2b4f` |
| `--omni-border` (ink) | `#3a2a4a` | `#e9defa` |
| `--omni-text` | `#2a1d3a` | `#f6eefe` |
| `--omni-text-muted` | `#6a5878` | `#c4b3d9` |
| `--omni-accent` | `#6b4bb8` purple | `#b79cf2` lilac (dark text on filled buttons) |
| `--omni-magic` | `#2f8f7f` teal | `#8fe3cf` mint |
| `--omni-danger` | `#c2414f` | `#ff8a95` |
| `--omni-heal` | `#3f8a4f` | `#9fdc8f` |
| `--omni-temp` | `#4a6fc0` | `#a9c0ff` |
| `--omni-warn` | `#b5651d` | `#ffc97a` |
| Swirl colours | butter `#f7d77a`, peach `#f6c4a0`, mint `#bfe6d3`, lilac `#cdb8ef`, pink `#f2b6cf` | plum `#4a3566`, mauve `#8a5d8f`, dusty rose `#b07a95`, near-black `#170f22`, lilac `#7d68b3` |

Spell-type colours follow each palette, using the same pastel family as Feywild. Radius: card 22 px, button 999 px (pill).

## Fonts

- **Display:** a free OFL handwritten rounded font from `@fontsource`. Try Gaegu (bold), Sniglet and Mali. Pick the one that reads best at 20 px and still looks good at 64 px. Load it only when a Bloom theme is active, if Vite allows that cheaply. Otherwise the cost is about 30 KB.
- **Body and numbers:** keep Inter. Hand fonts make dice, HP and DCs harder to read, and we need tabular figures.
- **Outline effect:** `paint-order: stroke fill` with `-webkit-text-stroke`, plus a 2 px offset `text-shadow` in ink. Use it on `.font-display` headings and the title only.

## How it fits the current theme system

- **Registry** (`src/theme/themes.ts`): add `bloom-day` (scheme light) and `bloom-night` (scheme dark). Both get `title: true` and an ambient effect: new `'petals'` and `'sparkles'` values. Add a new group, `garden` ("Garden"). Synonyms: flowers, garden, pastel, cute, cozy, cottagecore, spring, sunny, purple, lilac, gloomy, aesthetic. Find reads the registry, so no separate Find entry is needed.
- **CSS:** one file per theme in `src/theme/themes/`, following the existing pattern. Each sets every colour token plus `--omni-font-display`, the radii and `--omni-bg-image`.
- **Sticker controls:** these are theme-scoped rules, e.g. `[data-theme='bloom-day'] .rounded-btn { border-width: 2px; box-shadow: 0 2px 0 var(--omni-border); }`. A press moves the button down 1 px and drops the shadow. `rounded-btn` appears about 300 times and `rounded-card` about 160 times, so dense rows (spell lists, chips inside cards) may need to stay at 1 px. Audit them in task 2.
- **Swirl shader:** add an entry in `src/ui/theme/shaders.ts` for each theme. Use a slow domain-warped swirl in the palette colours plus grain. `ShaderLayer` already falls back to CSS pieces when WebGL fails, and the layer already pauses on hidden tabs.
- **Garden frame (new):** a `ThemeDecor` component next to `AmbientLayer`. It is `aria-hidden`, has `pointer-events: none` and sits behind content. It renders only for themes that declare `decor` in the registry, and only when the viewport leaves real side margins (check the actual content width beside `SideNav`; roughly 1280 px and wider). It is static at lite and off. At full, the flowers sway gently, using `transform` only.
- **Art:** 5–6 new SVG motifs: daisy, dotted puff, five-point star flower, eight-petal flower, leaf, vine segment. They use a sticker style: flat fill, 2 px ink outline, soft halo. Colours come from CSS variables, so one set serves both themes. Total size about 15 KB. Store them in `src/ui/theme/decor/`.

## Rules this must keep

- **Data never moves or hides.** The frame and grass stay outside the content column. Cards are solid, never see-through over the swirls.
- **WCAG AA** comes from the existing contrast test over every theme. Danger, heal and warn must stay ΔE ≥ 20 apart.
- **Animations only at full,** on `transform` and `opacity` only (the title may animate background position). The existing test enforces this.
- **Phones stay calm:** no frame, a static swirl image, no shader.
- **Print** uses the plain sheet, as now.
- **Own names and own art.** No names taken from the reference page, nothing traced.

## Tasks (one commit each)

1. **Foundation.** Add the registry entries, the Garden group, both CSS files with all tokens, the font package, the static swirl `--omni-bg-image` with grain, and the `theme-color` values. Make the contrast and meaning-colour tests pass. Add both themes to the visible list (and update the "hidden themes" test).
2. **Sticker controls.** Add outlined pill buttons, the filled main action, outlined cards, inputs and chips, and the press feedback. Check that the focus ring still shows against the ink outline. Audit Dashboard, Spellbook, Combat, Sheet and Compendium at 375 px and 1440 px, and thin out any rows that feel heavy.
3. **Title and headings.** The hand font goes on `.font-display` with the outline and shadow. `ThemeTitle` gets the outlined "OmniDnD": still at lite, with a slow gentle sway or sparkle at full. Its accessible name stays "OmniDnD".
4. **Swirl shader.** Add a day and a night swirl at full, matched to the static image so switching levels doesn't jump. Check the CSS fallback when WebGL is off.
5. **Flower art.** Draw the SVG motif set and preview it on both palettes. The user approves the art before task 6.
6. **Garden frame.** `ThemeDecor` puts vines and flowers in the desktop side margins and a low grass strip behind the bottom of the page. Add drifting petals (day) and sparkles (night) as ambient pieces. Nothing appears on phones or overlaps content at any width from 1024 px to 1920 px.
7. **Gate.** Take screenshots of both themes on 4 screens at 375 px and 1440 px. Contrast passes, no animations run at lite or off, and a desktop run stays near 60 fps. Then update the docs:
   - DESIGN.md §1: side decoration is allowed for themes that declare it.
   - A new decision in DECISIONS.md.
   - Up to 10 MANUAL_QA items (look and feel).
   - A CHANGELOG entry.
   - The live dev link for the user.

## Open questions (safe defaults)

- **A third "Dusk" variant** (the lilac middle mode in the reference)? Default: no. Add it later if wanted; it would be one more palette file.
- **Pair with System** so the OS light or dark setting picks Day or Night? Default: no, keep two plain themes. A "Bloom (follow system)" choice could come later.
- **Small corner flowers on phones?** Default: none, to keep phones calm and data clear.

## Effort and risks

- About 7 tasks. Tasks 2 and 6 are the biggest.
- **Contrast on cream and pastels** is the main risk; the automatic test catches it.
- **Heavy outlines on dense screens** could look cluttered. Task 2 audits them and keeps inner rows thin.
- **The art takes time.** It has to look hand-made without copying the reference. The user approval step in task 5 guards this.
- **Shader cost on laptops:** it runs at full only, already pauses on hidden tabs, and the gate checks fps.
