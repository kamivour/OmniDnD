# How the reworked themes were designed

This note covers the prompt and the method behind Bloom and the eleven reworked themes (Barovia to Prism). Use it to design a new theme or to redo an old one.

**Skills used:** none. No design skill or plugin was involved. The work used the normal file and shell tools, small throwaway Node scripts that draw the SVG scenes, and Playwright for screenshots and frame-rate checks.

## The prompt

What worked was a short request that named the problem, followed by an explicit order:

> These themes look flat: plain 2D effects, nothing memorable. Make each one show its vibe the way Bloom does. The font does not have to be a doodle font; it just has to fit.
>
> Follow the proposed order, start with X, and keep going to the end.

To reuse it for one theme:

> Redesign the <name> theme so its place is obvious at a glance. Give it its own painted background scene, a heading and body font pair, a card and button treatment, desktop side-frame art and full-effects motion. Own art only. Check it at 375 px and 1440 px, at full and off effects, then commit look, frame and gate separately.

## The method (per theme)

Every theme went through three commits: **look**, then **frame**, then **gate**.

1. **Pick a place and one strong idea.** Barovia is a gothic graveyard under a blood moon. Mechanus is a clockwork hall. Prism is holographic glass. Write the idea down in [THEME_REWORK_PLAN.md](THEME_REWORK_PLAN.md) first.
2. **Look.**
   - **Painted scene:** a script draws `src/theme/art/<id>-scene.svg` at 1600 × 1000 with slice fit. Keep the middle calm so content stays readable. Put detail at the edges and in the sky.
   - **Font pair:** a display face with character for headings, plus a readable body face. Check the body font at size; some fonts have odd metrics.
   - **Cards and buttons:** each theme gets one texture or edge, such as marble with a gilded ring, riveted plates, or a rainbow glass edge. Nested cards and spell rows stay plain.
   - **Main button:** a material, such as gold leaf, brass or iridescent foil.
3. **Frame (desktop only).**
   - The side columns get art in `src/ui/theme/decor/<theme>.tsx`: a tiling spine, pieces on each side and a ground strip.
   - Every colour comes from `--<prefix>-art-*` variables, and the motif test enforces this.
   - Give pieces a small motion: sway, bob, tick or flicker.
   - Add a drift layer, such as petals, embers or bokeh, at the full effects level.
4. **Shader at full effects.**
   - If the full-effects shader hides the painted scene, make it an overlay that only adds light, mist or rays on top.
   - Keep an opaque shader only when it is itself on theme.
5. **Gate.**
   - Unhide the theme and add it to the test lists.
   - Take screenshots at 375 px and 1440 px.
   - Measure frame rate: 60 fps at full, no animation at off.
   - Run `npm run generate:previews` so the Settings picker shows the new background.
   - Add one MANUAL_QA question, then update CHANGELOG and PROGRESS.

## Rules that kept quality up

- **Look at screenshots after every change.** Most fixes came from seeing the result: a gauge hidden behind a title, scene gears fighting the frame, a shard over a link.
- **Scene and frame must not compete.** When frame art arrives, dim or remove the matching scene detail.
- **Motion only under `[data-fx='full']`.** Phones and the off level stay still.
- **Readability beats effect.** Raise surface opacity, soften scene lines behind buttons, and drop fonts that fuse letters.
- **Own art, nothing traced.** Avoid famous compositions and product-identity creatures. Use generic subjects instead: no beholders or modrons, and no single-triangle prism with a beam.

## Pitfalls met

| Problem | Fix |
| --- | --- |
| Decorative font fused letters ("OO" in THE FOOL) | Swap to a cleaner face (Forum) |
| A body font rendered 3× too big with `font-size-adjust` | Remove the adjust for that font |
| An ink border via `border-image` looked jagged or like tape | Use a plain line plus an inset shadow |
| Two decor files exported the same name (`Crystal`) | Give motif names that are unique across themes |
| An SVG attribute lost its space and the whole scene vanished | Check the generated SVG after every script edit |
