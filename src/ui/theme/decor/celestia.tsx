import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Mount Celestia frame art: a fluted marble column wound with laurel, a radiant sun disc, doves,
 * small clouds, a gold laurel wreath, a lyre, a white plume, and a flaming urn on marble steps in
 * the clouds. Colours come from mount-celestia.css variables. The sun carries `celestia-turn`
 * (it turns slowly), doves and clouds carry `celestia-float` (they bob) and the urn's fire
 * carries `celestia-flame` (it flickers).
 */

const MARBLE = 'var(--celestia-art-marble)';
const VEIN = 'var(--celestia-art-vein)';
const SHADE = 'var(--celestia-art-shade)';
const GOLD = 'var(--celestia-art-gold)';
const GOLD_LIT = 'var(--celestia-art-gold-lit)';
const LEAF = 'var(--celestia-art-leaf)';
const LEAF_LIT = 'var(--celestia-art-leaf-lit)';
const CLOUD = 'var(--celestia-art-cloud)';
const CLOUD_SHADE = 'var(--celestia-art-cloud-shade)';
const FLAME = 'var(--celestia-art-flame)';
const INK = 'var(--celestia-art-ink)';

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
      className={cx('celestia-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A pointed leaf 10 long, its stem at (x, y), pointing at angle a (degrees). */
function leaf(x: number, y: number, a: number, len = 10) {
  const w = len * 0.38;
  return (
    <path
      key={`${x}-${y}-${a}`}
      d={`M0 0Q${len / 2} ${-w} ${len} 0Q${len / 2} ${w} 0 0Z`}
      transform={`translate(${x} ${y}) rotate(${a})`}
    />
  );
}

/** A 32 × 120 length of fluted marble column wound with laurel, tiling down the column. */
export function Column({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 32 120" className={className} style={style}>
      <path d="M5 0H27V120H5Z" fill={MARBLE} />
      <path d="M5 0H10V120H5Z" fill={CLOUD} opacity={0.8} />
      <path d="M22 0H27V120H22Z" fill={SHADE} opacity={0.7} />
      <path d="M11 0V120M16 0V120M21 0V120" stroke={VEIN} strokeWidth={1.2} />
      <path
        d="M16 0C22 10 27 20 27 30S22 50 16 60S5 80 5 90S10 110 16 120"
        stroke={LEAF}
        strokeWidth={1.6}
        fill="none"
      />
      <g fill={LEAF}>
        {leaf(21, 8, -30)}
        {leaf(26, 22, 200)}
        {leaf(25, 40, 20)}
        {leaf(19, 54, 160)}
        {leaf(11, 66, -20)}
        {leaf(6, 82, 200)}
        {leaf(6, 98, 20)}
        {leaf(12, 112, 160)}
      </g>
      <g fill={LEAF_LIT}>
        {leaf(24, 14, 40, 8)}
        {leaf(22, 48, -40, 8)}
        {leaf(8, 74, 140, 8)}
        {leaf(9, 106, -140, 8)}
      </g>
    </Svg>
  );
}

/** A radiant sun disc with long and short rays. Turns slowly. */
export function SunDisc({ className, style }: MotifProps) {
  const rays = [];
  for (let i = 0; i < 16; i++) {
    const long = i % 2 === 0;
    rays.push(
      <path
        key={i}
        d={long ? 'M30 13L32 0L34 13Z' : 'M30.6 15L32 6L33.4 15Z'}
        transform={`rotate(${i * 22.5} 32 32)`}
      />,
    );
  }
  return (
    <Svg className={cx('celestia-turn', className)} style={style}>
      <g fill={GOLD}>{rays}</g>
      <circle cx={32} cy={32} r={16} fill={GOLD} />
      <circle cx={32} cy={32} r={13} fill={GOLD_LIT} />
      <circle cx={32} cy={32} r={9} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.7} />
      <circle cx={28} cy={28} r={3} fill={CLOUD} opacity={0.7} />
    </Svg>
  );
}

/** A white dove in flight, wings raised. Width 1.33 of its height. */
export function Dove({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 64 48" className={cx('celestia-float', className)} style={style}>
      <path
        d="M4 30C10 28 14 26 18 28L22 26C20 18 18 8 22 2C28 10 32 18 32 26C36 20 42 12 50 10C48 18 44 24 38 28C44 28 50 26 54 24C58 23 62 25 60 28C56 34 46 38 34 38C28 38 22 36 18 34C14 36 8 38 2 36C4 34 6 32 4 30Z"
        fill={CLOUD}
      />
      <path d="M22 26C20 18 18 8 22 2C28 10 32 18 32 26" fill={CLOUD_SHADE} opacity={0.8} />
      <path d="M38 28C44 22 46 16 50 10" stroke={CLOUD_SHADE} strokeWidth={1.2} fill="none" />
      <path d="M60 28L64 27L60 26Z" fill={GOLD} />
      <circle cx={56} cy={26} r={1} fill={INK} />
    </Svg>
  );
}

/** A small cloud with a flat, shaded underside. Width 2 of its height. */
export function Cloud({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 96 48" className={cx('celestia-float', className)} style={style}>
      <ellipse cx={48} cy={40} rx={42} ry={6} fill={CLOUD_SHADE} />
      <g fill={CLOUD}>
        <circle cx={28} cy={28} r={14} />
        <circle cx={48} cy={20} r={18} />
        <circle cx={68} cy={28} r={13} />
        <circle cx={82} cy={33} r={8} />
        <circle cx={14} cy={33} r={8} />
        <rect x={10} y={28} width={78} height={12} rx={6} />
      </g>
      <path
        d="M36 12C40 6 52 5 58 10"
        stroke={GOLD_LIT}
        strokeWidth={1.6}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

/** A gold laurel wreath tied with a ribbon at the foot. */
export function Laurel({ className, style }: MotifProps) {
  const leaves = [];
  for (let i = 0; i < 7; i++) {
    const a = 110 + i * 26;
    const rad = (a * Math.PI) / 180;
    const x = +(32 + Math.cos(rad) * 22).toFixed(1);
    const y = +(32 + Math.sin(rad) * 22).toFixed(1);
    leaves.push(leaf(x, y, a + 120, 11), leaf(x, y, a + 60, 9));
    const mx = +(64 - x).toFixed(1);
    leaves.push(leaf(mx, y, 60 - a, 11), leaf(mx, y, 120 - a, 9));
  }
  return (
    <Svg className={className} style={style}>
      <path
        d="M24 52C12 44 8 30 14 16M40 52C52 44 56 30 50 16"
        stroke={GOLD}
        strokeWidth={1.6}
        fill="none"
      />
      <g fill={GOLD}>{leaves}</g>
      <path d="M26 54L32 50L38 54L36 62L32 56L28 62Z" fill={GOLD_LIT} />
    </Svg>
  );
}

/** A gold lyre with three strings. Width 0.75 of its height. */
export function Lyre({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 48 64" className={className} style={style}>
      <path
        d="M14 54C6 46 4 32 8 20C10 12 6 8 4 6M34 54C42 46 44 32 40 20C38 12 42 8 44 6"
        stroke={GOLD}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <path d="M6 16H42" stroke={GOLD} strokeWidth={3} strokeLinecap="round" />
      <path d="M18 16V54M24 16V54M30 16V54" stroke={GOLD_LIT} strokeWidth={1} />
      <path d="M10 52H38L36 60H12Z" fill={GOLD} />
      <path d="M12 54H36" stroke={GOLD_LIT} strokeWidth={1} />
    </Svg>
  );
}

/** A white plume. Width 0.375 of its height. */
export function Plume({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 24 64" className={className} style={style}>
      <path
        d="M12 62C10 44 4 28 8 10C10 4 14 2 16 4C22 16 18 40 12 62Z"
        fill={CLOUD}
        stroke={SHADE}
        strokeWidth={0.8}
      />
      <path d="M8 10C6 22 10 36 12 50" stroke={CLOUD_SHADE} strokeWidth={0.8} fill="none" />
      <path d="M12 62C12 44 12 22 14 4" stroke={GOLD} strokeWidth={1} fill="none" />
      <path
        d="M14 14L19 12M13 24L20 22M13 34L19 33M7 18L13 20M7 30L13 31"
        stroke={CLOUD_SHADE}
        strokeWidth={0.7}
      />
    </Svg>
  );
}

/** A marble urn with a gold band and a sacred flame. Width 0.75 of its height. */
export function Urn({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 48 64" className={className} style={style}>
      <path
        className="celestia-flame"
        d="M24 2C30 10 32 14 30 20C34 18 34 14 34 12C38 18 36 26 30 28H18C12 26 10 18 14 12C14 16 16 18 18 18C16 12 20 8 24 2Z"
        fill={FLAME}
      />
      <path d="M24 12C27 18 27 22 24 26C21 22 21 18 24 12Z" fill={GOLD_LIT} />
      <path d="M10 28H38L36 32H12Z" fill={GOLD} />
      <path d="M12 32H36C40 40 38 48 30 52H18C10 48 8 40 12 32Z" fill={MARBLE} />
      <path d="M12 32C10 40 12 46 16 50" stroke={CLOUD} strokeWidth={2} fill="none" />
      <path d="M34 34C37 41 35 47 31 51" stroke={SHADE} strokeWidth={2} fill="none" />
      <path d="M11 39H37" stroke={GOLD} strokeWidth={2.4} />
      <path d="M20 52H28V56H20Z" fill={SHADE} />
      <path d="M14 56H34V62H14Z" fill={MARBLE} />
      <path d="M14 56H34" stroke={GOLD} strokeWidth={1.4} />
    </Svg>
  );
}

/** A 120 × 32 strip of marble step resting in cloud, tiling side to side. */
export function Steps({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path d="M0 14H120V32H0Z" fill={MARBLE} />
      <path d="M0 14H120" stroke={GOLD} strokeWidth={1.6} />
      <path d="M0 22H120" stroke={VEIN} strokeWidth={1} />
      <path d="M30 22V32M90 22V32M60 14V22" stroke={VEIN} strokeWidth={1} />
      <g fill={CLOUD}>
        <circle cx={0} cy={28} r={8} />
        <circle cx={18} cy={30} r={6} />
        <circle cx={42} cy={29} r={7} />
        <circle cx={64} cy={31} r={5} />
        <circle cx={84} cy={28} r={8} />
        <circle cx={104} cy={30} r={6} />
        <circle cx={120} cy={28} r={8} />
      </g>
    </Svg>
  );
}

/** Every motif, for the tests. */
export const CELESTIA_MOTIFS = {
  Column,
  SunDisc,
  Dove,
  Cloud,
  Laurel,
  Lyre,
  Plume,
  Urn,
  Steps,
} as const;
