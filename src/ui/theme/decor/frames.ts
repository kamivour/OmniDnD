import type { ThemeId } from '../../../theme/themes';
import type { FrameArt } from './frame';
import { Daisy, Grass, Leaf, Octa, Puff, StarFlower, Vine } from './motifs';
import { Bat, Branch, Candles, Crow, Earth, Gravestone, IronBar, Lantern, Rose } from './barovia';
import { Bluebells, Butterfly, Ferns, FeyVine, Mushrooms, Wisteria } from './feywild';
import { Birch, Bough, Crystal, Drift, Icicles, Owl, RuneStone, Wolf } from './icewind';
import { Basalt, Brazier, Crust, Flames, LavaDrip, Salamander, Shards } from './fire';
import { Chain, Contract, Grate, Imp, Seal, Sigil, Spikes } from './hells';
import { Feather, Hourglass, Lilies, Mirror, Mist, Raven, Trunk, Wraith } from './shadowfell';
import { Amethyst, CaveFloor, Dripstone, Glowcaps, Spider, Stalactites, Web } from './underdark';
import { Astrolabe, Comet, Cord, Isle, Moonlet, Planet, Rock, Sparkle } from './astral';
import {
  BrassGear,
  FloorPlate,
  Gauge,
  Gearbox,
  Pendulum,
  Piston,
  Spring,
  SteelGear,
  Valve,
} from './mechanus';
import { Cloud, Column, Dove, Laurel, Lyre, Plume, Steps, SunDisc, Urn } from './celestia';
import { Cluster, Cube, Diamond, Glint, Ledge, Orb, Point, Prism, Rod } from './prism';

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

/** Barovia: a wrought-iron gate bar, a hanging lantern, bare branches, a crow, bats and roses,
 * with gravestones and candles in the dead grass. */
const BAROVIA: FrameArt = {
  spines: [{ Motif: IronBar, width: 28, height: 120, at: 0.42 }],
  left: [
    { Motif: Lantern, top: 0, dx: 31, size: 124, turn: 0, ratio: 0.5, hang: true },
    { Motif: Branch, top: 22, dx: -10, size: 68, turn: -6, ratio: 1.6 },
    { Motif: Crow, top: 18, dx: 7, size: 54, turn: 0 },
    { Motif: Bat, top: 41, dx: 22, size: 30, turn: -12, ratio: 2 },
    { Motif: Rose, top: 55, dx: -2, size: 68, turn: 8 },
    { Motif: Branch, top: 68, dx: 0, size: 59, turn: 10, ratio: 1.6 },
  ],
  right: [
    { Motif: Branch, top: 12, dx: -5, size: 62, turn: 4, ratio: 1.6 },
    { Motif: Bat, top: 26, dx: 14, size: 35, turn: 10, ratio: 2 },
    { Motif: Bat, top: 31, dx: -17, size: 22, turn: -8, ratio: 2 },
    { Motif: Lantern, top: 38, dx: 26, size: 108, turn: 0, ratio: 0.5, hang: true },
    { Motif: Rose, top: 62, dx: 5, size: 59, turn: -10 },
    { Motif: Crow, top: 72, dx: -7, size: 46, turn: 0 },
  ],
  ground: {
    tile: { Motif: Earth, width: 120, height: 32 },
    bits: [
      { Motif: Gravestone, top: 0, dx: 0, size: 59, turn: -6, ratio: 0.8 },
      { Motif: Candles, top: 0, dx: 7, size: 41, turn: 0, ratio: 1.2 },
    ],
  },
};

/** Feywild: a twisting vine hung with wisteria, butterflies and bluebells, mushrooms in ferns. */
const FEYWILD: FrameArt = {
  spines: [{ Motif: FeyVine, width: 40, height: 120, at: 0.36 }],
  left: [
    { Motif: Wisteria, tone: 1, top: 0, dx: 26, size: 120, turn: 0, ratio: 0.4, hang: true },
    { Motif: Wisteria, tone: 2, top: 0, dx: -18, size: 86, turn: 0, ratio: 0.4, hang: true },
    { Motif: Butterfly, tone: 1, top: 24, dx: 30, size: 40, turn: -14, ratio: 1.2 },
    { Motif: Bluebells, top: 38, dx: -14, size: 102, turn: -6 },
    { Motif: Butterfly, tone: 2, top: 55, dx: -20, size: 30, turn: 18, ratio: 1.2 },
    { Motif: Bluebells, top: 66, dx: 18, size: 90, turn: 10 },
  ],
  right: [
    { Motif: Wisteria, tone: 3, top: 0, dx: 14, size: 110, turn: 0, ratio: 0.4, hang: true },
    { Motif: Butterfly, tone: 2, top: 18, dx: -22, size: 36, turn: 12, ratio: 1.2 },
    { Motif: Wisteria, tone: 1, top: 22, dx: 30, size: 76, turn: 0, ratio: 0.4, hang: true },
    { Motif: Bluebells, top: 48, dx: -10, size: 96, turn: 8 },
    { Motif: Butterfly, tone: 1, top: 62, dx: 24, size: 32, turn: -10, ratio: 1.2 },
    { Motif: Bluebells, top: 72, dx: 0, size: 84, turn: -12 },
  ],
  ground: {
    tile: { Motif: Ferns, width: 120, height: 32 },
    bits: [
      { Motif: Mushrooms, top: 0, dx: 0, size: 44, turn: 0, ratio: 1.25 },
      { Motif: Mushrooms, top: 0, dx: 12, size: 32, turn: 0, ratio: 1.25 },
    ],
  },
};

/** Icewind Dale: a birch hung with icicles, snowy boughs, an owl and crystals; a wolf and a rune
 * stone in the drifts. */
const ICEWIND_DALE: FrameArt = {
  spines: [{ Motif: Birch, width: 30, height: 120, at: 0.3 }],
  left: [
    { Motif: Icicles, top: 6, dx: 30, size: 60, turn: 0, ratio: 1.4, hang: true },
    { Motif: Bough, top: 16, dx: 18, size: 64, turn: -4, ratio: 1.5 },
    { Motif: Owl, top: 10, dx: 30, size: 52, turn: 0 },
    { Motif: Crystal, top: 34, dx: 46, size: 34, turn: 0 },
    { Motif: Bough, top: 50, dx: 20, size: 58, turn: 6, ratio: 1.5 },
    { Motif: Crystal, top: 64, dx: -6, size: 24, turn: 20 },
  ],
  right: [
    { Motif: Icicles, top: 6, dx: 20, size: 54, turn: 0, ratio: 1.4, hang: true },
    { Motif: Crystal, top: 20, dx: 40, size: 28, turn: 10 },
    { Motif: Bough, top: 30, dx: 22, size: 62, turn: 2, ratio: 1.5 },
    { Motif: Crystal, top: 48, dx: 0, size: 38, turn: 0 },
    { Motif: Bough, top: 62, dx: 18, size: 56, turn: -6, ratio: 1.5 },
  ],
  ground: {
    tile: { Motif: Drift, width: 120, height: 32 },
    bits: [
      { Motif: Wolf, top: 0, dx: 4, size: 56, turn: 0, ratio: 1.1 },
      { Motif: RuneStone, top: 0, dx: 10, size: 48, turn: 3, ratio: 0.7 },
    ],
  },
};

/** Fire: a basalt column with lava dripping from above, flames, a salamander and obsidian;
 * braziers on the cracked crust. */
const FIRE: FrameArt = {
  spines: [{ Motif: Basalt, width: 36, height: 120, at: 0.32 }],
  left: [
    { Motif: LavaDrip, top: 6, dx: 34, size: 91, turn: 0, ratio: 0.6, hang: true },
    { Motif: Flames, top: 20, dx: 34, size: 83, turn: 0, ratio: 0.8 },
    { Motif: Salamander, top: 34, dx: 0, size: 91, turn: -8, ratio: 0.6 },
    { Motif: Shards, top: 54, dx: 36, size: 73, turn: 6 },
    { Motif: Flames, top: 68, dx: -4, size: 68, turn: 0, ratio: 0.8 },
  ],
  right: [
    { Motif: LavaDrip, top: 6, dx: 22, size: 78, turn: 0, ratio: 0.6, hang: true },
    { Motif: Shards, top: 22, dx: 34, size: 65, turn: -4 },
    { Motif: Flames, top: 40, dx: 30, size: 78, turn: 0, ratio: 0.8 },
    { Motif: Salamander, top: 58, dx: 2, size: 81, turn: 10, ratio: 0.6 },
  ],
  ground: {
    tile: { Motif: Crust, width: 120, height: 32 },
    bits: [
      { Motif: Brazier, top: 0, dx: 4, size: 68, turn: 0, ratio: 0.9 },
      { Motif: Shards, top: 0, dx: 10, size: 52, turn: 0 },
    ],
  },
};

/** Nine Hells: a hanging chain with signed contracts, wax seals, sigils and an imp; brass spikes
 * on an iron grate over the fires. */
const NINE_HELLS: FrameArt = {
  spines: [{ Motif: Chain, width: 24, height: 120, at: 0.34 }],
  left: [
    { Motif: Contract, top: 4, dx: 30, size: 150, turn: 0, ratio: 0.55, hang: true },
    { Motif: Sigil, top: 30, dx: -8, size: 60, turn: 0 },
    { Motif: Seal, top: 44, dx: 34, size: 38, turn: -12 },
    { Motif: Imp, top: 58, dx: 10, size: 50, turn: -6, ratio: 1.4 },
    { Motif: Sigil, top: 74, dx: 30, size: 40, turn: 0 },
  ],
  right: [
    { Motif: Sigil, top: 10, dx: 30, size: 52, turn: 0 },
    { Motif: Contract, top: 22, dx: -18, size: 130, turn: 0, ratio: 0.55, hang: true },
    { Motif: Imp, top: 40, dx: 26, size: 46, turn: 8, ratio: 1.4 },
    { Motif: Seal, top: 60, dx: -4, size: 42, turn: 10 },
    { Motif: Sigil, top: 70, dx: 28, size: 36, turn: 0 },
  ],
  ground: {
    tile: { Motif: Grate, width: 120, height: 32 },
    bits: [
      { Motif: Spikes, top: 0, dx: 0, size: 56, turn: 0 },
      { Motif: Seal, top: 0, dx: 12, size: 30, turn: 14 },
    ],
  },
};

/** Shadowfell: an ink-brushed dead trunk with ravens, a wraith, a cracked mirror and feathers;
 * an hourglass and withered lilies in the mist. */
const SHADOWFELL: FrameArt = {
  spines: [{ Motif: Trunk, width: 30, height: 120, at: 0.3 }],
  left: [
    { Motif: Mirror, top: 4, dx: 32, size: 143, turn: 0, ratio: 0.5, hang: true },
    { Motif: Raven, top: 22, dx: 6, size: 88, turn: 0 },
    { Motif: Feather, top: 42, dx: 34, size: 68, turn: 24, ratio: 0.35 },
    { Motif: Wraith, top: 56, dx: 22, size: 125, turn: 0, ratio: 0.6 },
    { Motif: Feather, top: 76, dx: -10, size: 52, turn: -30, ratio: 0.35 },
  ],
  right: [
    { Motif: Feather, top: 10, dx: 30, size: 60, turn: -18, ratio: 0.35 },
    { Motif: Wraith, top: 24, dx: 26, size: 114, turn: 0, ratio: 0.6 },
    { Motif: Raven, top: 48, dx: 4, size: 81, turn: 0 },
    { Motif: Mirror, top: 58, dx: 30, size: 117, turn: 0, ratio: 0.5, hang: true },
  ],
  ground: {
    tile: { Motif: Mist, width: 120, height: 32 },
    bits: [
      { Motif: Hourglass, top: 0, dx: 4, size: 65, turn: -4, ratio: 0.6 },
      { Motif: Lilies, top: 0, dx: 10, size: 68, turn: 0, ratio: 0.8 },
    ],
  },
};

/** Underdark: a dripstone column with stalactites, a spider on its thread, a web and amethyst;
 * glowing mushrooms on a mossy cave floor. */
const UNDERDARK: FrameArt = {
  spines: [{ Motif: Dripstone, width: 32, height: 120, at: 0.3 }],
  left: [
    { Motif: Stalactites, top: 4, dx: 30, size: 143, turn: 0, ratio: 0.6, hang: true },
    { Motif: Web, top: 20, dx: -8, size: 83, turn: 0 },
    { Motif: Glowcaps, top: 36, dx: 26, size: 91, turn: 6, ratio: 0.8 },
    { Motif: Amethyst, top: 56, dx: -6, size: 83, turn: -8 },
    { Motif: Glowcaps, top: 74, dx: 24, size: 73, turn: -10, ratio: 0.8 },
  ],
  right: [
    { Motif: Spider, top: 4, dx: 34, size: 169, turn: 0, ratio: 0.5, hang: true },
    { Motif: Amethyst, top: 30, dx: 2, size: 75, turn: 8 },
    { Motif: Stalactites, top: 44, dx: 30, size: 117, turn: 0, ratio: 0.6, hang: true },
    { Motif: Glowcaps, top: 64, dx: -4, size: 86, turn: 8, ratio: 0.8 },
  ],
  ground: {
    tile: { Motif: CaveFloor, width: 120, height: 32 },
    bits: [
      { Motif: Glowcaps, top: 0, dx: 4, size: 73, turn: 0, ratio: 0.8 },
      { Motif: Amethyst, top: 0, dx: 10, size: 57, turn: 0 },
    ],
  },
};

/** Astral Sea: a braided silver cord among stars, a ringed planet, a moonlet, a comet and
 * drifting rocks; an astrolabe on a floating isle. */
const ASTRAL_SEA: FrameArt = {
  spines: [{ Motif: Cord, width: 24, height: 120, at: 0.32 }],
  left: [
    { Motif: Sparkle, top: 8, dx: 30, size: 44, turn: 0 },
    { Motif: Planet, top: 20, dx: 12, size: 83, turn: -10, ratio: 1.4 },
    { Motif: Sparkle, top: 38, dx: -14, size: 29, turn: 0 },
    { Motif: Rock, top: 48, dx: 30, size: 73, turn: 14 },
    { Motif: Comet, top: 64, dx: 6, size: 73, turn: 0, ratio: 1.8 },
    { Motif: Sparkle, top: 80, dx: 30, size: 34, turn: 0 },
  ],
  right: [
    { Motif: Moonlet, top: 10, dx: 24, size: 86, turn: 0 },
    { Motif: Sparkle, top: 28, dx: -10, size: 36, turn: 0 },
    { Motif: Rock, top: 40, dx: 20, size: 60, turn: -20 },
    { Motif: Sparkle, top: 56, dx: 34, size: 26, turn: 0 },
    { Motif: Planet, top: 66, dx: 4, size: 70, turn: 12, ratio: 1.4 },
  ],
  ground: {
    tile: { Motif: Isle, width: 120, height: 32 },
    bits: [
      { Motif: Astrolabe, top: 0, dx: 4, size: 73, turn: 0 },
      { Motif: Rock, top: 0, dx: 12, size: 44, turn: 10 },
    ],
  },
};

/** Mechanus: a piston rod with meshing gears, a pendulum, a gauge and a spring; gearboxes and a
 * valve on a riveted floor plate. */
const MECHANUS: FrameArt = {
  spines: [{ Motif: Piston, width: 28, height: 120, at: 0.32 }],
  left: [
    { Motif: Pendulum, top: 4, dx: 32, size: 182, turn: 0, ratio: 0.4, hang: true },
    { Motif: BrassGear, top: 30, dx: 0, size: 99, turn: 0 },
    { Motif: SteelGear, top: 38, dx: 40, size: 65, turn: 15 },
    { Motif: Gauge, top: 58, dx: 22, size: 75, turn: 0 },
    { Motif: Spring, top: 74, dx: -10, size: 78, turn: 0, ratio: 0.5 },
  ],
  right: [
    { Motif: Gauge, top: 10, dx: 24, size: 68, turn: 0 },
    { Motif: SteelGear, top: 30, dx: -4, size: 73, turn: 0 },
    { Motif: BrassGear, top: 40, dx: 34, size: 91, turn: 10 },
    { Motif: Pendulum, top: 52, dx: 4, size: 143, turn: 0, ratio: 0.4, hang: true },
  ],
  ground: {
    tile: { Motif: FloorPlate, width: 120, height: 32 },
    bits: [
      { Motif: Gearbox, top: 0, dx: 4, size: 65, turn: 0, ratio: 1.2 },
      { Motif: Valve, top: 0, dx: 10, size: 60, turn: 0 },
    ],
  },
};

/** Mount Celestia: a marble column wound with laurel, a sun disc, doves, clouds, a wreath, a lyre
 * and a plume; a flaming urn and a lyre on marble steps in the clouds. */
const MOUNT_CELESTIA: FrameArt = {
  spines: [{ Motif: Column, width: 40, height: 150, at: 0.3 }],
  left: [
    { Motif: SunDisc, top: 6, dx: 30, size: 78, turn: 0 },
    { Motif: Dove, top: 24, dx: 2, size: 66, turn: -6, ratio: 1.33 },
    { Motif: Cloud, top: 36, dx: 36, size: 40, turn: 0, ratio: 2 },
    { Motif: Laurel, top: 50, dx: 18, size: 70, turn: 0 },
    { Motif: Plume, top: 66, dx: -6, size: 84, turn: 20, ratio: 0.375 },
    { Motif: Cloud, top: 78, dx: 30, size: 34, turn: 0, ratio: 2 },
  ],
  right: [
    { Motif: Cloud, top: 8, dx: 20, size: 42, turn: 0, ratio: 2 },
    { Motif: Laurel, top: 22, dx: 26, size: 62, turn: 0 },
    { Motif: Dove, top: 40, dx: 4, size: 60, turn: 4, ratio: 1.33 },
    { Motif: Lyre, top: 54, dx: 30, size: 72, turn: -6, ratio: 0.75 },
    { Motif: Plume, top: 72, dx: 2, size: 76, turn: -16, ratio: 0.375 },
  ],
  ground: {
    tile: { Motif: Steps, width: 120, height: 32 },
    bits: [
      { Motif: Urn, top: 0, dx: 6, size: 72, turn: 0, ratio: 0.75 },
      { Motif: Lyre, top: 0, dx: 12, size: 46, turn: 0, ratio: 0.75 },
    ],
  },
};

/** Prism: a glass rod with refracting beads; prisms, crystals, an orb, a cube, a diamond and
 * glints floating beside it; crystal clusters on a glass ledge. */
const PRISM: FrameArt = {
  spines: [{ Motif: Rod, width: 24, height: 120, at: 0.3 }],
  left: [
    { Motif: Prism, top: 9, dx: 26, size: 100, turn: -8 },
    { Motif: Glint, top: 22, dx: -12, size: 26, turn: 0 },
    { Motif: Orb, top: 30, dx: 34, size: 70, turn: 0 },
    { Motif: Point, top: 46, dx: 4, size: 93, turn: 16, ratio: 0.5 },
    { Motif: Glint, top: 58, dx: 40, size: 20, turn: 0 },
    { Motif: Cube, top: 66, dx: 24, size: 75, turn: 8 },
    { Motif: Diamond, top: 80, dx: -6, size: 60, turn: 0, ratio: 0.75 },
  ],
  right: [
    { Motif: Diamond, top: 8, dx: 30, size: 73, turn: 0, ratio: 0.75 },
    { Motif: Glint, top: 20, dx: 0, size: 24, turn: 0 },
    { Motif: Cube, top: 30, dx: 22, size: 68, turn: -10 },
    { Motif: Prism, top: 46, dx: 4, size: 90, turn: 12 },
    { Motif: Glint, top: 60, dx: 40, size: 18, turn: 0 },
    { Motif: Orb, top: 70, dx: 20, size: 58, turn: 0 },
  ],
  ground: {
    tile: { Motif: Ledge, width: 120, height: 32 },
    bits: [
      { Motif: Cluster, top: 0, dx: 4, size: 88, turn: 0, ratio: 1.2 },
      { Motif: Point, top: 0, dx: 12, size: 65, turn: -8, ratio: 0.5 },
    ],
  },
};

/** Side-frame art per theme (src/ui/theme/decor). Themes without an entry have no frame. */
export const FRAMES: Partial<Record<ThemeId, FrameArt>> = {
  'bloom-day': BLOOM,
  'bloom-night': BLOOM,
  barovia: BAROVIA,
  feywild: FEYWILD,
  'icewind-dale': ICEWIND_DALE,
  fire: FIRE,
  'nine-hells': NINE_HELLS,
  shadowfell: SHADOWFELL,
  underdark: UNDERDARK,
  'astral-sea': ASTRAL_SEA,
  mechanus: MECHANUS,
  'mount-celestia': MOUNT_CELESTIA,
  prism: PRISM,
};
