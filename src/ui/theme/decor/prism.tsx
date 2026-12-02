import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Prism frame art: a glass rod with refracting beads, a tilted three-sided prism spilling a
 * small rainbow, crystal points, a glass orb, a glass cube, an eight-sided diamond, four-point
 * glints, and crystal clusters on a glass ledge. Colours come from prism.css variables. Pieces
 * carry `prism-float` (they bob and tilt), `prism-turn` (they turn slowly), `prism-twinkle`
 * (glints flare) and `prism-shimmer` (rainbows brighten and fade).
 */

const GLASS = 'var(--prism-art-glass)';
const GLASS_DEEP = 'var(--prism-art-glass-deep)';
const EDGE = 'var(--prism-art-edge)';
const SHINE = 'var(--prism-art-shine)';
const SPECTRUM = [
  'var(--prism-art-red)',
  'var(--prism-art-orange)',
  'var(--prism-art-yellow)',
  'var(--prism-art-green)',
  'var(--prism-art-cyan)',
  'var(--prism-art-blue)',
  'var(--prism-art-violet)',
];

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
      className={cx('prism-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Seven thin spectrum lines fanning from (x, y) at angle a (degrees). */
function Fan({
  x,
  y,
  a,
  len,
  spread,
}: {
  x: number;
  y: number;
  a: number;
  len: number;
  spread: number;
}) {
  return (
    <g className="prism-shimmer" strokeWidth={1.4} strokeLinecap="round">
      {SPECTRUM.map((colour, i) => {
        const ang = ((a + (i - 3) * spread) * Math.PI) / 180;
        const x2 = (x + Math.cos(ang) * len).toFixed(1);
        const y2 = (y + Math.sin(ang) * len).toFixed(1);
        return <path key={i} d={`M${x} ${y}L${x2} ${y2}`} stroke={colour} />;
      })}
    </g>
  );
}

/** A 24 × 120 length of glass rod with a faceted bead, tiling down the column. Red and violet
 * ghosts sit either side of the rod, as light splits at its edges. */
export function Rod({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 24 120" className={className} style={style}>
      <path d="M10.6 0V120" stroke={SPECTRUM[0]} strokeWidth={1} opacity={0.6} />
      <path d="M13.4 0V120" stroke={SPECTRUM[4]} strokeWidth={1} opacity={0.6} />
      <path d="M9 0H15V120H9Z" fill={GLASS} />
      <path d="M11 0V120" stroke={SHINE} strokeWidth={1} opacity={0.8} />
      <path
        d="M12 46L20 54L20 66L12 74L4 66L4 54Z"
        fill={GLASS_DEEP}
        stroke={EDGE}
        strokeWidth={1}
      />
      <path d="M12 46L12 74M4 54L20 66M20 54L4 66" stroke={EDGE} strokeWidth={0.6} opacity={0.5} />
      <path d="M12 46L4 54L4 60Z" fill={SHINE} opacity={0.5} />
    </Svg>
  );
}

/** A tilted three-sided glass prism, a small rainbow spilling from its foot. */
export function Prism({ className, style }: MotifProps) {
  return (
    <Svg className={cx('prism-float', className)} style={style}>
      <Fan x={40} y={50} a={30} len={22} spread={4} />
      <path d="M22 6L40 48L8 46Z" fill={GLASS} stroke={EDGE} strokeWidth={1.2} />
      <path d="M22 6L36 4L54 44L40 48Z" fill={GLASS_DEEP} stroke={EDGE} strokeWidth={1.2} />
      <path d="M40 48L54 44" stroke={EDGE} strokeWidth={1.2} />
      <path d="M22 6L12 40" stroke={SHINE} strokeWidth={1.6} strokeLinecap="round" opacity={0.85} />
      <path d="M36 4L50 36" stroke={SHINE} strokeWidth={1} opacity={0.5} />
      <path d="M18 30L30 30L34 38Z" fill={SPECTRUM[5]} opacity={0.35} />
      <path d="M26 20L38 18L44 30Z" fill={SPECTRUM[0]} opacity={0.25} />
    </Svg>
  );
}

/** A long hexagonal crystal point. Width 0.5 of its height. */
export function Point({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 32 64" className={className} style={style}>
      <path d="M16 2L26 16V54L16 62L6 54V16Z" fill={GLASS} stroke={EDGE} strokeWidth={1} />
      <path
        d="M16 2L16 62M6 16L16 22L26 16M16 22V62"
        stroke={EDGE}
        strokeWidth={0.7}
        opacity={0.6}
      />
      <path d="M16 22L26 16V54L16 62Z" fill={GLASS_DEEP} />
      <path d="M8 18V50" stroke={SHINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.8} />
      <path d="M18 30L24 26V40L18 44Z" fill={SPECTRUM[4]} opacity={0.3} />
      <path d="M18 46L24 42V50L18 54Z" fill={SPECTRUM[6]} opacity={0.3} />
    </Svg>
  );
}

/** A glass orb with a rainbow rim and a bright highlight. */
export function Orb({ className, style }: MotifProps) {
  return (
    <Svg className={cx('prism-float', className)} style={style}>
      <circle cx={32} cy={32} r={24} fill={GLASS} />
      {SPECTRUM.map((colour, i) => (
        <path
          key={i}
          d={`M${(32 + Math.cos((0.15 + i * 0.12) * Math.PI) * 23).toFixed(1)} ${(32 + Math.sin((0.15 + i * 0.12) * Math.PI) * 23).toFixed(1)}A23 23 0 0 1 ${(32 + Math.cos((0.27 + i * 0.12) * Math.PI) * 23).toFixed(1)} ${(32 + Math.sin((0.27 + i * 0.12) * Math.PI) * 23).toFixed(1)}`}
          stroke={colour}
          strokeWidth={2.4}
          fill="none"
          opacity={0.75}
        />
      ))}
      <circle cx={32} cy={32} r={24} fill="none" stroke={EDGE} strokeWidth={1} />
      <ellipse
        cx={24}
        cy={21}
        rx={8}
        ry={5}
        fill={SHINE}
        opacity={0.6}
        transform="rotate(-30 24 21)"
      />
      <circle cx={40} cy={44} r={2} fill={SHINE} opacity={0.5} />
    </Svg>
  );
}

/** A glass cube seen from above a corner. */
export function Cube({ className, style }: MotifProps) {
  return (
    <Svg className={cx('prism-float', className)} style={style}>
      <path d="M32 8L54 20L32 32L10 20Z" fill={GLASS} stroke={EDGE} strokeWidth={1} />
      <path d="M10 20L32 32V58L10 46Z" fill={GLASS_DEEP} stroke={EDGE} strokeWidth={1} />
      <path d="M54 20L32 32V58L54 46Z" fill={GLASS} stroke={EDGE} strokeWidth={1} />
      <path d="M32 8L10 20" stroke={SHINE} strokeWidth={1.6} strokeLinecap="round" opacity={0.85} />
      <path d="M36 40L50 32V40L36 48Z" fill={SPECTRUM[2]} opacity={0.25} />
      <path d="M14 30L26 37V44L14 37Z" fill={SPECTRUM[5]} opacity={0.3} />
    </Svg>
  );
}

/** An eight-sided diamond that turns slowly. Width 0.75 of its height. */
export function Diamond({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 48 64" className={cx('prism-turn', className)} style={style}>
      <path d="M24 2L44 30L24 62L4 30Z" fill={GLASS} stroke={EDGE} strokeWidth={1} />
      <path
        d="M24 2L30 30L24 62M24 2L18 30L24 62M4 30H44"
        stroke={EDGE}
        strokeWidth={0.7}
        opacity={0.6}
      />
      <path d="M24 2L44 30L30 30Z" fill={GLASS_DEEP} />
      <path d="M30 30L44 30L24 62Z" fill={SPECTRUM[6]} opacity={0.25} />
      <path d="M4 30L18 30L24 62Z" fill={SPECTRUM[4]} opacity={0.25} />
      <path d="M24 2L4 30" stroke={SHINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.85} />
    </Svg>
  );
}

/** A four-point glint that flares now and then. */
export function Glint({ className, style }: MotifProps) {
  return (
    <Svg className={cx('prism-twinkle', className)} style={style}>
      <path d="M32 4L35 29L60 32L35 35L32 60L29 35L4 32L29 29Z" fill={SHINE} />
      <path
        d="M32 18L33.5 30.5L46 32L33.5 33.5L32 46L30.5 33.5L18 32L30.5 30.5Z"
        fill={SPECTRUM[5]}
        opacity={0.5}
      />
    </Svg>
  );
}

/** A cluster of crystal points on a small base. Width 1.2 of its height. */
export function Cluster({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 72 60" className={className} style={style}>
      <path d="M14 58L10 30L18 20L24 30L22 58Z" fill={GLASS} stroke={EDGE} strokeWidth={0.8} />
      <path d="M50 58L48 26L56 16L62 26L60 58Z" fill={GLASS} stroke={EDGE} strokeWidth={0.8} />
      <path d="M26 58L24 16L36 2L46 16L44 58Z" fill={GLASS_DEEP} stroke={EDGE} strokeWidth={1} />
      <path d="M36 2L36 58M24 16L36 22L46 16" stroke={EDGE} strokeWidth={0.6} opacity={0.6} />
      <path d="M27 20V52" stroke={SHINE} strokeWidth={1.4} strokeLinecap="round" opacity={0.8} />
      <path d="M38 26L44 22V40L38 44Z" fill={SPECTRUM[4]} opacity={0.35} />
      <path d="M12 34L17 26V40L12 46Z" fill={SPECTRUM[0]} opacity={0.3} />
      <path d="M50 30L55 24V36L50 42Z" fill={SPECTRUM[2]} opacity={0.3} />
    </Svg>
  );
}

/** A 120 × 32 strip of glass ledge, tiling side to side, a spectrum line along its edge. */
export function Ledge({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path d="M0 14H120V32H0Z" fill={GLASS_DEEP} />
      <path d="M0 14H120" stroke={EDGE} strokeWidth={1.2} />
      {SPECTRUM.map((colour, i) => (
        <path
          key={i}
          d={`M${i * 17} 16.5H${i * 17 + 17}`}
          stroke={colour}
          strokeWidth={1.4}
          opacity={0.7}
        />
      ))}
      <path
        d="M8 22L20 30M48 20L64 30M92 22L104 30"
        stroke={SHINE}
        strokeWidth={0.8}
        opacity={0.3}
      />
    </Svg>
  );
}

/** Every motif, for the tests. */
export const PRISM_MOTIFS = {
  Rod,
  Prism,
  Point,
  Orb,
  Cube,
  Diamond,
  Glint,
  Cluster,
  Ledge,
} as const;
