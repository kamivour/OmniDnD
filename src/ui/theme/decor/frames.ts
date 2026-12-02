import type { ThemeId } from '../../../theme/themes';
import type { FrameArt } from './frame';
import { Daisy, Grass, Leaf, Octa, Puff, StarFlower, Vine } from './motifs';

/** Bloom: flowers on a vine, grass at the foot. */
const BLOOM: FrameArt = {
  spines: [{ Motif: Vine, width: 44, height: 132, at: 0.3 }],
  left: [
    { Motif: Daisy, tone: 1, top: 9, dx: 6, size: 60, turn: -8 },
    { Motif: Leaf, top: 19, dx: 34, size: 32, turn: 15 },
    { Motif: Puff, tone: 2, top: 28, dx: -6, size: 48, turn: 0 },
    { Motif: StarFlower, tone: 4, top: 43, dx: 12, size: 52, turn: 12 },
    { Motif: Leaf, top: 53, dx: -26, size: 30, turn: -100 },
    { Motif: Octa, tone: 3, top: 61, dx: 2, size: 56, turn: -6 },
    { Motif: Daisy, tone: 5, top: 76, dx: 16, size: 44, turn: 10 },
  ],
  right: [
    { Motif: Octa, tone: 2, top: 12, dx: 4, size: 54, turn: 8 },
    { Motif: Daisy, tone: 3, top: 27, dx: 14, size: 48, turn: -10 },
    { Motif: Leaf, top: 37, dx: -24, size: 30, turn: -95 },
    { Motif: StarFlower, tone: 5, top: 47, dx: 0, size: 50, turn: -14 },
    { Motif: Puff, tone: 3, top: 62, dx: 16, size: 44, turn: 0 },
    { Motif: Daisy, tone: 1, top: 75, dx: -4, size: 54, turn: 6 },
  ],
  ground: {
    tile: { Motif: Grass, width: 96, height: 32 },
    bits: [
      { Motif: StarFlower, tone: 2, top: 0, dx: 0, size: 30, turn: -10 },
      { Motif: Daisy, tone: 1, top: 0, dx: 0, size: 34, turn: 6 },
    ],
  },
};

/** Side-frame art per theme (src/ui/theme/decor). Themes without an entry have no frame. */
export const FRAMES: Partial<Record<ThemeId, FrameArt>> = {
  'bloom-day': BLOOM,
  'bloom-night': BLOOM,
};
