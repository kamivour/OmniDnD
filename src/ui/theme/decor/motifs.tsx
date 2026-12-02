import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';

/**
 * Bloom garden motifs: flat "sticker" flowers with an ink outline. Every colour comes from a CSS
 * variable set by bloom-day.css or bloom-night.css, so one set of shapes serves both themes. The
 * outline stays 2 px at any size (bloom.css sets non-scaling strokes); the halo is a CSS filter.
 * Petal angles and lengths wobble a little on purpose, so the shapes feel drawn by hand.
 */

/** Petal colours, 1 to 5: cream, lilac, pink, butter, peach (dusk tones at night). */
export type BloomTone = 1 | 2 | 3 | 4 | 5;

export interface MotifProps {
  tone?: BloomTone;
  className?: string;
  style?: CSSProperties;
}

const petal = (tone: BloomTone) => `var(--bloom-petal-${tone})`;
const INK = 'var(--bloom-outline)';
const CENTER = 'var(--bloom-center)';
const DOT = 'var(--bloom-dot)';
const LEAF = 'var(--bloom-leaf)';
const LEAF_DARK = 'var(--bloom-leaf-2)';

/** Small fixed wobbles (degrees, then length scale), reused by index so renders never change. */
const TWIST = [0, 4, -3, 2, -5, 3, -2, 5, -4, 1, -1, 3];
const STRETCH = [1, 0.93, 1.04, 0.96, 1.02, 0.9, 1.05, 0.95, 1, 0.92, 1.03, 0.97];
const twist = (i: number) => TWIST[i % TWIST.length] ?? 0;
const stretch = (i: number) => STRETCH[i % STRETCH.length] ?? 1;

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
      className={cx('bloom-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
      stroke={INK}
      strokeWidth={2}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}

/** One copy of `d` per angle, each turned and stretched about the centre (32, 32). */
function Ring({
  d,
  count,
  offset = 0,
  fill,
}: {
  d: string;
  count: number;
  offset?: number;
  fill: (i: number) => string;
}) {
  return Array.from({ length: count }, (_, i) => (
    <path
      key={i}
      d={d}
      fill={fill(i)}
      transform={`translate(32 32) rotate(${offset + (360 / count) * i + twist(i)}) scale(1 ${stretch(i)}) translate(-32 -32)`}
    />
  ));
}

/** Ten round petals around a sunny centre. */
export function Daisy({ tone = 1, ...rest }: MotifProps) {
  return (
    <Svg {...rest}>
      <Ring
        d="M32 31C26.5 24 26.5 10 32 5.5C37.5 10 37.5 24 32 31Z"
        count={10}
        fill={() => petal(tone)}
      />
      <ellipse cx={32} cy={32} rx={8} ry={7.3} transform="rotate(-12 32 32)" fill={CENTER} />
      <g stroke="none" fill={DOT}>
        <circle cx={29.5} cy={30.5} r={1.1} />
        <circle cx={34} cy={33.5} r={1.1} />
        <circle cx={31} cy={35} r={0.9} />
      </g>
    </Svg>
  );
}

/** Scalloped outline: `n` round bumps on a circle of radius `r`. */
function scallop(n: number, r: number, bump: number): string {
  const at = (i: number) => {
    const a = (i / n) * Math.PI * 2 + (twist(i) * Math.PI) / 360;
    return `${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`;
  };
  let d = `M${at(0)}`;
  for (let i = 1; i <= n; i++) d += `A${bump} ${bump} 0 0 1 ${at(i % n)}`;
  return `${d}Z`;
}

const PUFF = scallop(9, 21, 7.6);
const PUFF_DOTS: [number, number, number][] = [
  [24, 26, 1.8],
  [33, 22, 1.5],
  [40, 29, 1.9],
  [27, 36, 1.5],
  [37, 39, 1.8],
  [31, 31, 1.3],
  [44, 37, 1.2],
  [21, 33, 1.1],
];

/** A round, scalloped pompom flower speckled with dots. */
export function Puff({ tone = 2, ...rest }: MotifProps) {
  return (
    <Svg {...rest}>
      <path d={PUFF} fill={petal(tone)} />
      <g stroke="none" fill={DOT}>
        {PUFF_DOTS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
    </Svg>
  );
}

/** Five-point outline with soft round tips. */
function star(points: number, outer: number, inner: number): string {
  const pt = (a: number, r: number) =>
    `${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`;
  const step = (Math.PI * 2) / points;
  let d = '';
  for (let i = 0; i < points; i++) {
    const a = -Math.PI / 2 + step * i + (twist(i) * Math.PI) / 180;
    const r = outer * stretch(i);
    d += `${i ? 'L' : 'M'}${pt(a - step / 2, inner)}`;
    d += `L${pt(a - 0.16, r * 0.82)}Q${pt(a, r * 1.04)} ${pt(a + 0.16, r * 0.82)}`;
  }
  return `${d}Z`;
}

const STAR = star(5, 27, 12.5);

/** A plump five-point star flower with a small round centre. */
export function StarFlower({ tone = 4, ...rest }: MotifProps) {
  return (
    <Svg {...rest}>
      <path d={STAR} fill={petal(tone)} />
      <circle cx={32} cy={33} r={5.5} fill={CENTER} />
      <circle cx={30.4} cy={31.4} r={1.4} stroke="none" fill="var(--bloom-shine)" />
    </Svg>
  );
}

/** Eight pointed petals over eight green sepals, with a ringed centre. */
export function Octa({ tone = 3, ...rest }: MotifProps) {
  return (
    <Svg {...rest}>
      <Ring d="M32 32Q25.5 20 32 9Q38.5 20 32 32Z" count={8} offset={22.5} fill={() => LEAF} />
      <Ring d="M32 32Q24.5 18 32 4.5Q39.5 18 32 32Z" count={8} fill={() => petal(tone)} />
      <circle cx={32} cy={32} r={7} fill={CENTER} />
      <circle cx={32} cy={32} r={3.2} fill={DOT} />
    </Svg>
  );
}

/** A single leaf with a centre vein. */
export function Leaf({ className, style }: Omit<MotifProps, 'tone'>) {
  return (
    <Svg className={className} style={style}>
      <path d="M9 55C8 33 27 11 56 8C55 35 35 55 9 55Z" fill={LEAF} />
      <path d="M11 53C25 40 37 27 50 14M27 38L26 29M36 29L44 30" fill="none" stroke={LEAF_DARK} />
    </Svg>
  );
}

/**
 * A 40 × 120 stretch of vine that tiles top to bottom: the stem leaves the bottom on the same
 * line and slope as it enters the top. Two small leaves sprout on opposite sides.
 */
export function Vine({ className, style }: Omit<MotifProps, 'tone'>) {
  const stem = 'M20 0C34 20 34 40 20 60C6 80 6 100 20 120';
  return (
    <Svg view="0 0 40 120" className={className} style={style}>
      <path d={stem} fill="none" strokeWidth={5} />
      <path d={stem} fill="none" stroke={LEAF} strokeWidth={2.5} />
      <path d="M29.5 33C32 22 37 16 45 14C45 25 39 32 29.5 33Z" fill={LEAF} />
      <path d="M10.5 88C7 79 2 74 -5 73C-4 84 2 89 10.5 88Z" fill={LEAF} />
      <circle cx={26} cy={47} r={2.4} fill={petal(3)} />
    </Svg>
  );
}

/** Blade heights and leans for one 120-wide strip of grass. */
const BLADES: [number, number][] = [
  [14, -2],
  [24, 3],
  [10, 1],
  [30, -4],
  [18, 2],
  [26, -1],
  [12, 4],
  [22, -3],
  [32, 2],
  [16, -2],
  [20, 3],
  [28, -1],
];
const GRASS =
  BLADES.map(([h, lean], i) => {
    const x = i * 10;
    return `${i ? 'L' : 'M'}${x} 40Q${x + 3} ${40 - h * 0.6} ${x + 5 + lean} ${40 - h}Q${x + 7} ${40 - h * 0.6} ${x + 10} 40`;
  }).join('') + 'L120 46L0 46Z';

/**
 * A 120 × 40 strip of grass that tiles side to side.
 */
export function Grass({ className, style }: Omit<MotifProps, 'tone'>) {
  return (
    <Svg view="0 0 120 40" className={className} style={style}>
      <path d={GRASS} fill={LEAF} />
    </Svg>
  );
}

/** Every motif, for the garden frame and its tests. */
export const MOTIFS = { Daisy, Puff, StarFlower, Octa, Leaf, Vine, Grass } as const;
