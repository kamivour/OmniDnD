# Hidden theme rework plan (side task)

The 11 hidden themes (D196) change only colours and add one flat particle layer, so they feel like recoloured Dark. Bloom works because it has a full identity on five layers at once. Each hidden theme gets the same five layers, in its own style. A doodle font is not required; what matters is that every layer tells the same story.

## The five layers (what Bloom taught us)

| Layer | Bloom | What each theme needs |
|---|---|---|
| Background | Painted swirl image plus a moving shader | Its own scene with depth: a still image at lite, a shader at full |
| Controls | Ink-outlined sticker pills that sink when pressed | Its own shape language for cards, buttons and chips: corners, edges, texture, press feel |
| Type | Hand font everywhere, outlined title | A display font that carries the mood; body may stay Inter where data is dense |
| Frame | Vines and flowers in the free desktop margins | Its own art in the margins (D282 rules), plus a small top or bottom edge piece |
| Motion | Sway, drifting petals, sparkle | One signature motion that fits the place, calm enough to ignore |

## Theme concepts

Fonts are free OFL candidates from `@fontsource`; the preview step picks the final one.

**Elemental Plane of Fire — obsidian forge.** Background: dark basalt crust with slow-glowing lava cracks and heat haze. Controls: obsidian slabs with chipped (chamfered) corners and a thin ember glow along the edge; a press flares the glow. Type: heavy carved serif (Metamorphous, Grenze). Frame: basalt pillars with lava drips. Motion: embers rising, heat shimmer.

**Nine Hells — infernal contract.** Background: dark red vellum with faint summoning circles that turn very slowly, and ash. Controls: brass-riveted plates; chips look like wax seals; a press stamps. Type: blackletter for headings (Pirata One), with a red ink underline. Frame: hanging chains and brass spikes. Motion: sigils pulse, ash falls.

**Icewind Dale — aurora over the tundra.** Background: night snowfield under green and violet aurora ribbons. Controls: cut-ice cards with a faceted bevel highlight; frost grows into the corners on hover. Type: carved runic-feel serif (Cinzel or Marcellus). Frame: icicles under the top bar, pine silhouettes in the margins. Motion: aurora drift, snow.

**Feywild — enchanted twilight glade.** Background: dusky forest with soft bokeh lights and glowing mushrooms. Controls: leaf-shaped cards (two opposite corners round, two sharp) with an iridescent wing-sheen edge. Type: elegant italic serif (Cormorant Garamond). Frame: hanging wisteria and fairy lights. Motion: fireflies, slow shimmer.

**Shadowfell — ink and gloom.** Background: grey fog layers, film grain and a heavy vignette. Controls: cards with rough ink-bled edges (SVG displacement filter) and torn-paper dividers. Colour is scarce: only danger, heal and the accent stay coloured, so the data that matters pops. Type: old printed serif (IM Fell English). Frame: bare branches and crows. Motion: fog drifts, shadows creep in from the edges.

**Underdark — faerzress caverns.** Background: layered cave walls with purple faerzress veins and cyan fungus glow. Controls: rough-cut stone cards (irregular clipped outline) with a glowing fungus edge. Type: angular fantasy serif (Almendra). Frame: stalactites from the top, mushroom clusters in the bottom corners. Motion: spores float up, veins pulse.

**Astral Sea — silver void.** Background: deep nebula with parallax star layers and distant floating rock islands. Controls: thin silver-line cards with constellation dots at the corners; lines draw between them on hover. Type: wide-spaced silver serif (Cinzel). Frame: silver cords drifting through the margins. Motion: twinkle, a rare shooting star.

**Mechanus — clockwork order.** Background: blueprint grid behind layered gears turning at different speeds. Controls: brass plates with an engraved bevel and rivets; toggles look like mechanical switches; HP and slot numbers in a gauge-style mono font. Type: engineered sans (Michroma or Federo). Frame: gear trains and a pendulum. Motion: everything ticks in steps, never smoothly.

**Barovia — gothic horror.** Background: mist over a dark forest, castle silhouette, blood-red moon. Controls: wrought-iron filigree corners on cards; focus glows like candlelight. Type: blackletter (UnifrakturMaguntia) for headings only. Frame: iron gate bars and bare trees, candles with flickering flames at the bottom. Motion: mist drift, candle flicker, a rare bat.

**Mount Celestia — radiant heaven (light).** Background: sea of clouds with slow god rays. Controls: marble-textured cards with a gilded edge and a soft halo on hover. Type: classical capitals (Forum) over a book serif (Lora). Frame: white columns with laurel vines. Motion: light rays turn, motes rise, a gold glint sweeps the title.

**Prism — holographic glass.** Background: iridescent ribbons and faceted shards; ribbed-glass shader at full. Controls: frosted glass with a rainbow refraction edge and a holographic foil sheen that follows the pointer. Type: geometric headings (Sora) over a rounded body font (Outfit). Frame: floating glass prisms that split light. Motion: sheen and slow colour flow.

## Shared groundwork (task 0, once)

- Generalise `ThemeDecor`: replace `garden` with a `decor` entry per theme (side art, optional top edge and bottom corners, drift pieces), so each theme only supplies art.
- Shape helpers in CSS: chamfered, leaf and rough-cut card outlines that keep the focus ring and borders working.
- Load each display font only when its theme is active.
- A shader entry per theme in `src/ui/theme/shaders.ts`, matched to its still background.

## Per-theme tasks (one commit each)

Every hidden theme already has a GPU background at full; it is tuned, not rewritten. The user asked for all themes in one run (2026-12-03), so the art is reviewed at each gate, not before the frame.

1. **Look:** palette, painted still background, control shapes, title, headings and font.
2. **Frame:** art set, side frame, drift pieces and signature motion; shader tuned to match.
3. **Gate:** screenshots at 375 px and 1440 px, contrast test, nothing moves when effects are off, about 60 fps; unhide the theme; docs.

## Rules (same as Bloom)

- Data never moves or hides; cards stay solid over busy backgrounds.
- Every text colour reaches WCAG AA (tested). Danger, heal and warn stay clearly apart.
- Animations run at full only; phones get still art and no frame.
- Own art only, nothing traced.

## Open questions (safe defaults)

- **Order.** Default: Barovia, Feywild, Icewind Dale, Fire, then the rest. The user may reorder.
- **Unhide one at a time?** Default: yes, each theme becomes visible at its own gate.
- **Body font.** Default: keep Inter for body and numbers; only Mechanus swaps numbers to its gauge font.
