import type { ComponentType, CSSProperties } from 'react';

/** Narrowest free margin (px) worth decorating, and the widest column the frame uses. */
export const MIN_ROOM = 104;
export const MAX_COLUMN = 150;

/**
 * Width of each frame column for the free space beside the content, or 0 for none. Only the
 * hub screens leave margins (their content stops at 1024 px); character screens fill the window.
 */
export function frameColumn(room: number): number {
  return room >= MIN_ROOM ? Math.min(room - 16, MAX_COLUMN) : 0;
}

/** Every theme's art takes these: a colour slot (the theme's CSS decides what it means). */
export interface MotifProps {
  tone?: number;
  className?: string;
  style?: CSSProperties;
}

export type Motif = ComponentType<MotifProps>;

/** One piece of art placed in a column. */
export interface Bit {
  Motif: Motif;
  tone?: number;
  /** Height on the screen, in percent (ignored on the ground). */
  top: number;
  /** Offset from the column's spine, in px at full column width. */
  dx: number;
  size: number;
  /** Resting angle, degrees. */
  turn: number;
  /** Width over height, for art that is not square. Default 1. */
  ratio?: number;
  /** Pivot for the theme's motion: flowers sway from the base, chains swing from the top. */
  hang?: boolean;
}

/** Art that tiles: down the column (a vine, a chain) or along the ground (grass, cobbles). */
export interface Tile {
  Motif: Motif;
  width: number;
  height: number;
  /** For a spine: where it runs, as a share of the column width from the outer edge. */
  at?: number;
  /** For a spine: start offset in px, so it can run up past the top. Default -24. */
  from?: number;
}

/**
 * A theme's side frame (D282): the left column; the right one is its mirror image with its own
 * pieces. Colours come from the theme's CSS variables, so the art never hard-codes a colour.
 */
export interface FrameArt {
  spines?: readonly Tile[];
  left: readonly Bit[];
  right: readonly Bit[];
  ground?: { tile: Tile; bits: readonly Bit[] };
}
