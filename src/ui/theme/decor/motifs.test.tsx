import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BAROVIA_MOTIFS } from './barovia';
import { FEYWILD_MOTIFS } from './feywild';
import { ICEWIND_MOTIFS } from './icewind';
import { FIRE_MOTIFS } from './fire';
import { HELLS_MOTIFS } from './hells';
import { SHADOWFELL_MOTIFS } from './shadowfell';
import { UNDERDARK_MOTIFS } from './underdark';
import { ASTRAL_MOTIFS } from './astral';
import { MECHANUS_MOTIFS } from './mechanus';
import { CELESTIA_MOTIFS } from './celestia';
import { PRISM_MOTIFS } from './prism';
import { MOTIFS } from './motifs';

/** Each theme's frame art, with the prefix its colour variables must use. */
const SETS: [string, string, Record<string, ComponentType>][] = [
  ['Bloom', 'bloom', MOTIFS],
  ['Barovia', 'barovia', BAROVIA_MOTIFS],
  ['Feywild', 'fey', FEYWILD_MOTIFS],
  ['Icewind Dale', 'ice', ICEWIND_MOTIFS],
  ['Fire', 'fire', FIRE_MOTIFS],
  ['Nine Hells', 'hells', HELLS_MOTIFS],
  ['Shadowfell', 'shade', SHADOWFELL_MOTIFS],
  ['Underdark', 'under', UNDERDARK_MOTIFS],
  ['Astral Sea', 'astral', ASTRAL_MOTIFS],
  ['Mechanus', 'mech', MECHANUS_MOTIFS],
  ['Mount Celestia', 'celestia', CELESTIA_MOTIFS],
  ['Prism', 'prism', PRISM_MOTIFS],
];

describe.each(SETS)('%s frame art', (_, prefix, motifs) => {
  for (const [name, Motif] of Object.entries(motifs)) {
    const svg = renderToStaticMarkup(createElement(Motif));

    it(`${name} is hidden from screen readers`, () => {
      expect(svg).toMatch(/^<svg[^>]*aria-hidden="true"/);
      expect(svg).toContain('focusable="false"');
    });

    it(`${name} takes every colour from the theme`, () => {
      expect(svg).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
      for (const [, colour] of svg.matchAll(/(?:fill|stroke)="([^"]+)"/g)) {
        expect(colour, `${name}: ${colour}`).toMatch(
          new RegExp(`^(var\\(--${prefix}-[a-z0-9-]+\\)|none)$`),
        );
      }
    });

    it(`${name} renders the same shapes every time`, () => {
      expect(renderToStaticMarkup(createElement(Motif))).toBe(svg);
    });
  }
});
