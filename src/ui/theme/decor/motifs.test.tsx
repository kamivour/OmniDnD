import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MOTIFS } from './motifs';

describe('Bloom garden motifs', () => {
  for (const [name, Motif] of Object.entries(MOTIFS)) {
    const svg = renderToStaticMarkup(createElement(Motif));

    it(`${name} is hidden from screen readers`, () => {
      expect(svg).toMatch(/^<svg[^>]*aria-hidden="true"/);
      expect(svg).toContain('focusable="false"');
    });

    it(`${name} takes every colour from the theme`, () => {
      expect(svg).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
      for (const [, colour] of svg.matchAll(/(?:fill|stroke)="([^"]+)"/g)) {
        expect(colour, `${name}: ${colour}`).toMatch(/^(var\(--bloom-[a-z0-9-]+\)|none)$/);
      }
    });
  }

  it('renders the same shapes every time (no random wobble)', () => {
    const once = renderToStaticMarkup(createElement(MOTIFS.Daisy));
    expect(renderToStaticMarkup(createElement(MOTIFS.Daisy))).toBe(once);
  });
});
