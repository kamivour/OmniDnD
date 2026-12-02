import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Mechanus frame art: a riveted piston rod, small meshing gears, a swinging pendulum, a gauge,
 * a valve wheel, a coiled spring and gearboxes on a riveted floor plate. Colours come from
 * mechanus.css variables. Gears carry `mech-gear` and `mech-gear-back` (they turn in ticks, the
 * back ones the other way) and the pendulum carries `mech-pendulum` (it swings).
 */

const BRASS = 'var(--mech-art-brass)';
const BRASS_LIT = 'var(--mech-art-brass-lit)';
const STEEL = 'var(--mech-art-steel)';
const STEEL_LIT = 'var(--mech-art-steel-lit)';
const DARK = 'var(--mech-art-dark)';
const FACE = 'var(--mech-art-face)';
const NEEDLE = 'var(--mech-art-needle)';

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
      className={cx('mech-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Outline of a gear with n teeth, outer radius R and root radius r, around (c, c). */
function gearPath(c: number, n: number, R: number, r: number) {
  const points: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = (Math.PI * 2) / n;
    for (const [f, rad] of [
      [0, r],
      [0.12, R],
      [0.38, R],
      [0.5, r],
    ] as const) {
      points.push(
        `${(c + Math.cos(a + w * f) * rad).toFixed(1)} ${(c + Math.sin(a + w * f) * rad).toFixed(1)}`,
      );
    }
  }
  return `M${points.join('L')}Z`;
}

/** A gear body: toothed rim, four spokes and a hub. */
function GearBody({ teeth, fill, rim }: { teeth: number; fill: string; rim: string }) {
  return (
    <>
      <path d={gearPath(32, teeth, 30, 25)} fill={fill} />
      <circle cx={32} cy={32} r={19} fill={DARK} />
      <path d="M32 14V50M14 32H50" stroke={fill} strokeWidth={5} />
      <circle cx={32} cy={32} r={19} fill="none" stroke={fill} strokeWidth={4} />
      <circle cx={32} cy={32} r={7} fill={fill} />
      <circle cx={32} cy={32} r={2.6} fill={DARK} />
      <path
        d={gearPath(32, teeth, 30, 25)}
        fill="none"
        stroke={rim}
        strokeWidth={1}
        opacity={0.7}
      />
    </>
  );
}

/** A 28 × 120 length of piston rod with riveted collars, tiling down the column. */
export function Piston({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 28 120" className={className} style={style}>
      <path d="M9 0H19V120H9Z" fill={STEEL} />
      <path d="M10 0H12V120H10Z" fill={STEEL_LIT} opacity={0.7} />
      <path d="M4 50H24V70H4Z" fill={BRASS} />
      <path d="M4 50H24V53H4Z" fill={BRASS_LIT} opacity={0.8} />
      <circle cx={8} cy={60} r={1.6} fill={DARK} />
      <circle cx={20} cy={60} r={1.6} fill={DARK} />
    </Svg>
  );
}

/** A brass gear that turns in ticks. */
export function BrassGear({ className, style }: MotifProps) {
  return (
    <Svg className={cx('mech-gear', className)} style={style}>
      <GearBody teeth={12} fill={BRASS} rim={BRASS_LIT} />
    </Svg>
  );
}

/** A steel gear that turns the other way. */
export function SteelGear({ className, style }: MotifProps) {
  return (
    <Svg className={cx('mech-gear-back', className)} style={style}>
      <GearBody teeth={9} fill={STEEL} rim={STEEL_LIT} />
    </Svg>
  );
}

/** A pendulum hanging from a pivot, for hanging from the top. Width 0.4 of its height. */
export function Pendulum({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 40 100" className={cx('mech-pendulum', className)} style={style}>
      <circle cx={20} cy={4} r={4} fill={BRASS} />
      <path d="M20 4V78" stroke={STEEL_LIT} strokeWidth={2} />
      <circle cx={20} cy={84} r={12} fill={BRASS} />
      <circle cx={20} cy={84} r={8} fill="none" stroke={BRASS_LIT} strokeWidth={1.4} />
      <path
        d="M14 78C16 75 20 74 24 76"
        stroke={BRASS_LIT}
        strokeWidth={1.6}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

/** A round pressure gauge. */
export function Gauge({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <circle cx={32} cy={32} r={28} fill={DARK} stroke={BRASS} strokeWidth={4} />
      <circle cx={32} cy={32} r={22} fill={FACE} />
      <path
        d="M17 44L20 41M14 32H18M17 20L20 23M32 14V18M47 20L44 23M50 32H46M47 44L44 41"
        stroke={DARK}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <path d="M32 32L43 22" stroke={NEEDLE} strokeWidth={2} strokeLinecap="round" />
      <circle cx={32} cy={32} r={3} fill={BRASS} />
    </Svg>
  );
}

/** A valve wheel on a short pipe. */
export function Valve({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path d="M0 50H64V60H0Z" fill={STEEL} />
      <path d="M0 50H64" stroke={STEEL_LIT} strokeWidth={1} />
      <path d="M28 36H36V50H28Z" fill={STEEL} />
      <g className="mech-gear-back" style={{ transformOrigin: '32px 24px' }}>
        <circle cx={32} cy={24} r={18} fill="none" stroke={BRASS} strokeWidth={4} />
        <path d="M32 6V42M14 24H50M19 11L45 37M45 11L19 37" stroke={BRASS} strokeWidth={2.4} />
        <circle cx={32} cy={24} r={4} fill={BRASS_LIT} />
      </g>
    </Svg>
  );
}

/** A coiled steel spring. Width 0.5 of its height. */
export function Spring({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 32 64" className={className} style={style}>
      <path d="M6 2H26V6H6Z M6 58H26V62H6Z" fill={BRASS} />
      <path
        d="M8 6L24 12L8 18L24 24L8 30L24 36L8 42L24 48L8 54L24 58"
        stroke={STEEL_LIT}
        strokeWidth={2.4}
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

/** A small gearbox with a meshing pair showing through its window. Width 1.2 of its height. */
export function Gearbox({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 72 60" className={className} style={style}>
      <path d="M4 8H68V60H4Z" fill={STEEL} />
      <path d="M4 8H68" stroke={STEEL_LIT} strokeWidth={1.4} />
      <path d="M10 14H62V48H10Z" fill={DARK} />
      <g transform="translate(14 15) scale(0.5)">
        <g className="mech-gear" style={{ transformOrigin: '32px 32px' }}>
          <GearBody teeth={12} fill={BRASS} rim={BRASS_LIT} />
        </g>
      </g>
      <g transform="translate(38 19) scale(0.4)">
        <g className="mech-gear-back" style={{ transformOrigin: '32px 32px' }}>
          <GearBody teeth={9} fill={STEEL_LIT} rim={STEEL_LIT} />
        </g>
      </g>
      <circle cx={10} cy={54} r={1.8} fill={DARK} />
      <circle cx={62} cy={54} r={1.8} fill={DARK} />
    </Svg>
  );
}

/** A 120 × 32 strip of riveted floor plate, tiling side to side. */
export function FloorPlate({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path d="M0 12H120V32H0Z" fill={STEEL} />
      <path d="M0 12H120" stroke={BRASS} strokeWidth={2} />
      <path d="M0 15H120" stroke={STEEL_LIT} strokeWidth={0.8} opacity={0.6} />
      <path d="M60 14V32" stroke={DARK} strokeWidth={1.2} />
      {[8, 30, 52, 68, 90, 112].map((x) => (
        <circle key={x} cx={x} cy={22} r={1.8} fill={DARK} />
      ))}
    </Svg>
  );
}

/** Every motif, for the tests. */
export const MECHANUS_MOTIFS = {
  Piston,
  BrassGear,
  SteelGear,
  Pendulum,
  Gauge,
  Valve,
  Spring,
  Gearbox,
  FloorPlate,
} as const;
