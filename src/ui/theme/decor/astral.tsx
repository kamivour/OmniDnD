import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Astral Sea frame art: a braided silver cord, four-pointed stars, a ringed planet, a crescent
 * moonlet, a comet, an astrolabe and drifting rocks on a floating isle. Colours come from
 * astral-sea.css variables. Stars carry `astral-twinkle` and the astrolabe carries `astral-turn`
 * (both move at full effects).
 */

const SILVER = 'var(--astral-cord)';
const SILVER_DIM = 'var(--astral-cord-dim)';
const STAR = 'var(--astral-star-core)';
const GLOW = 'var(--astral-glow)';
const PLANET = 'var(--astral-planet)';
const PLANET_LIT = 'var(--astral-planet-lit)';
const RING = 'var(--astral-ring)';
const ROCK = 'var(--astral-rock)';
const ROCK_RIM = 'var(--astral-rock-rim)';
const TAIL = 'var(--astral-tail)';

function Svg({
  view = '0 0 64 64',
  className,
  style,
  children,
}: {
  view?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={view}
      className={cx('astral-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A 24 × 120 length of braided silver cord, tiling down the column. */
export function Cord({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 24 120" className={className} style={style}>
      <path
        d="M12 0C18 20 18 40 12 60C6 80 6 100 12 120"
        stroke={SILVER}
        strokeWidth={1.6}
        fill="none"
      />
      <path
        d="M12 0C6 20 6 40 12 60C18 80 18 100 12 120"
        stroke={SILVER_DIM}
        strokeWidth={1.4}
        fill="none"
      />
      <circle cx={12} cy={60} r={1.8} fill={STAR} />
    </Svg>
  );
}

/** A four-pointed star with a soft halo. */
export function Sparkle({ className, style }: MotifProps) {
  return (
    <Svg className={cx('astral-twinkle', className)} style={style}>
      <circle cx={32} cy={32} r={14} fill={GLOW} />
      <path
        d="M32 2C34 22 42 30 62 32C42 34 34 42 32 62C30 42 22 34 2 32C22 30 30 22 32 2Z"
        fill={STAR}
      />
    </Svg>
  );
}

/** A small ringed planet. Width 1.4 of its height. */
export function Planet({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 70 50" className={className} style={style}>
      <path d="M8 30C8 22 62 14 62 22" stroke={RING} strokeWidth={2.4} fill="none" />
      <circle cx={35} cy={25} r={15} fill={PLANET} />
      <path
        d="M24 16C28 12 36 11 42 14"
        stroke={PLANET_LIT}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M22 28C30 30 40 29 49 26"
        stroke={PLANET_LIT}
        strokeWidth={1}
        opacity={0.5}
        fill="none"
      />
      <path d="M62 22C62 30 8 38 8 30" stroke={RING} strokeWidth={2.4} fill="none" />
    </Svg>
  );
}

/** A crescent moonlet. */
export function Moonlet({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <circle cx={32} cy={32} r={20} fill={GLOW} />
      <path
        d="M40 12C28 14 20 22 20 32S28 50 40 52C28 56 12 48 12 32S28 8 40 12Z"
        fill={PLANET_LIT}
      />
    </Svg>
  );
}

/** A comet streaking down to the left. Width 1.8 of its height. */
export function Comet({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 90 50" className={className} style={style}>
      <path d="M86 4L20 36L24 42L88 10Z" fill={TAIL} opacity={0.5} />
      <path d="M86 8L22 38" stroke={TAIL} strokeWidth={1.4} opacity={0.8} />
      <circle cx={20} cy={40} r={8} fill={GLOW} />
      <circle cx={20} cy={40} r={4} fill={STAR} />
    </Svg>
  );
}

/** A silver astrolabe: rings within rings around a star. */
export function Astrolabe({ className, style }: MotifProps) {
  return (
    <Svg className={cx('astral-turn', className)} style={style}>
      <g fill="none" stroke={SILVER} strokeLinecap="round">
        <circle cx={32} cy={32} r={28} strokeWidth={1.6} />
        <ellipse cx={32} cy={32} rx={28} ry={10} strokeWidth={1.2} />
        <ellipse cx={32} cy={32} rx={10} ry={28} strokeWidth={1.2} />
        <ellipse cx={32} cy={32} rx={22} ry={22} strokeWidth={0.8} strokeDasharray="2 3" />
        <path d="M32 4V12M32 52V60M4 32H12M52 32H60" strokeWidth={1.6} />
      </g>
      <circle cx={32} cy={32} r={4} fill={STAR} />
    </Svg>
  );
}

/** A drifting rock with a silver rim of starlight. */
export function Rock({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path d="M10 26L22 12L42 10L56 22L54 40L40 54L20 52L8 40Z" fill={ROCK} />
      <path
        d="M10 26L22 12L42 10L56 22"
        stroke={ROCK_RIM}
        strokeWidth={1.6}
        fill="none"
        strokeLinejoin="round"
      />
      <path
        d="M22 30L30 26L36 32M38 42L44 38"
        stroke={ROCK_RIM}
        strokeWidth={0.8}
        opacity={0.5}
        fill="none"
      />
    </Svg>
  );
}

/** A 120 × 32 strip of floating isle, flat on top and crumbling below, tiling side to side. */
export function Isle({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path
        d="M0 10H120V18L112 24L104 20L96 28L86 22L76 30L66 22L56 28L46 21L36 29L26 22L16 27L8 20L0 24Z"
        fill={ROCK}
      />
      <path d="M0 10H120" stroke={ROCK_RIM} strokeWidth={1.6} />
      <path
        d="M20 16L26 14M58 15L66 17M94 14L100 16"
        stroke={ROCK_RIM}
        strokeWidth={0.8}
        opacity={0.5}
      />
    </Svg>
  );
}

/** Every motif, for the tests. */
export const ASTRAL_MOTIFS = {
  Cord,
  Sparkle,
  Planet,
  Moonlet,
  Comet,
  Astrolabe,
  Rock,
  Isle,
} as const;
