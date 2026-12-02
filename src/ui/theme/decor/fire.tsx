import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Fire frame art: a basalt column split by lava, lava dripping from above, living flames, a fire
 * salamander, obsidian shards and braziers on a cracked crust. Colours come from fire.css
 * variables. Flames carry `fire-flame` (they dance at full effects) and lava seams carry
 * `fire-seam` (they pulse).
 */

const ROCK = 'var(--fire-rock)';
const ROCK_TOP = 'var(--fire-rock-top)';
const LAVA = 'var(--fire-lava)';
const LAVA_HOT = 'var(--fire-lava-hot)';
const FLAME = 'var(--fire-flame)';
const FLAME_CORE = 'var(--fire-flame-core)';
const HALO = 'var(--fire-halo)';
const GLASS = 'var(--fire-glass)';
const GLASS_SHINE = 'var(--fire-glass-shine)';
const IRON = 'var(--fire-iron)';
const SCALE = 'var(--fire-scale)';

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
      className={cx('fire-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A tongue of flame with its halo, standing on (x, y). */
function Tongue({ x, y, h }: { x: number; y: number; h: number }) {
  const w = h * 0.42;
  return (
    <g className="fire-flame" style={{ transformOrigin: `${x}px ${y}px` }}>
      <ellipse cx={x} cy={y - h * 0.4} rx={w * 1.3} ry={h * 0.7} fill={HALO} />
      <path
        d={`M${x} ${y - h}C${x + w * 0.4} ${y - h * 0.7} ${x + w} ${y - h * 0.5} ${x + w * 0.8} ${y - h * 0.15}C${x + w * 0.6} ${y} ${x - w * 0.6} ${y} ${x - w * 0.8} ${y - h * 0.15}C${x - w} ${y - h * 0.45} ${x - w * 0.2} ${y - h * 0.55} ${x} ${y - h}Z`}
        fill={FLAME}
      />
      <path
        d={`M${x} ${y - h * 0.55}C${x + w * 0.4} ${y - h * 0.35} ${x + w * 0.45} ${y - h * 0.1} ${x} ${y - h * 0.04}C${x - w * 0.45} ${y - h * 0.1} ${x - w * 0.3} ${y - h * 0.35} ${x} ${y - h * 0.55}Z`}
        fill={FLAME_CORE}
      />
    </g>
  );
}

/** A 36 × 120 length of basalt column split by a lava seam, tiling down the column. */
export function Basalt({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 36 120" className={className} style={style}>
      <path d="M5 0H18V120H5Z" fill={ROCK_TOP} />
      <path d="M18 0H31V120H18Z" fill={ROCK} />
      <path d="M5 0H8V120H5Z" fill={LAVA} opacity={0.35} />
      <path d="M5 40L18 44L31 40M5 98L18 102L31 98" stroke={GLASS} strokeWidth={2} fill="none" />
      <g className="fire-seam">
        <path
          d="M5 41L18 45L31 41M24 45L22 58L25 70L23 80"
          stroke={LAVA}
          strokeWidth={1.4}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </Svg>
  );
}

/** Lava dripping from a ledge, for hanging from the top. Width 0.6 of its height. */
export function LavaDrip({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 36 60" className={className} style={style}>
      <path d="M0 0H36V7C30 9 24 6 18 8S6 9 0 7Z" fill={ROCK} />
      <g className="fire-seam">
        <path
          d="M8 7C8 16 6 22 8 28C10 32 13 28 12 22C11 16 12 10 12 7Z M22 7C22 20 19 32 22 42C24 48 28 44 27 36C26 26 27 14 27 7Z"
          fill={LAVA}
        />
        <circle cx={24} cy={52} r={2.6} fill={LAVA_HOT} />
        <path d="M23 12V34" stroke={LAVA_HOT} strokeWidth={1.2} strokeLinecap="round" />
      </g>
    </Svg>
  );
}

/** A pair of flames dancing on a rock. Width 0.8 of its height. */
export function Flames({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 48 60" className={className} style={style}>
      <Tongue x={20} y={52} h={44} />
      <Tongue x={32} y={54} h={28} />
      <path d="M6 60C8 52 14 50 24 50S42 52 44 60Z" fill={ROCK} />
    </Svg>
  );
}

/** A fire salamander climbing, glowing seams down its back. Width 0.6 of its height. */
export function Salamander({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 40 66" className={className} style={style}>
      <path
        d="M15 20L6 15L3 20M25 20L34 13L37 18M16 40L8 47L5 43M24 40L32 47L35 43"
        stroke={SCALE}
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M20 3C25 3 27 8 26 13C25 18 24 22 25 28C26 36 26 44 23 50C21 55 22 60 27 64C20 63 17 56 18 50C19 44 16 36 15 28C14 22 14 17 14 12C14 7 16 3 20 3Z"
        fill={SCALE}
      />
      <g className="fire-seam">
        <path
          d="M20 13V49"
          stroke={LAVA}
          strokeWidth={1.6}
          strokeDasharray="3 2.4"
          strokeLinecap="round"
        />
        <circle cx={17} cy={26} r={1.4} fill={LAVA_HOT} />
        <circle cx={23} cy={34} r={1.4} fill={LAVA_HOT} />
        <circle cx={17.5} cy={42} r={1.2} fill={LAVA_HOT} />
      </g>
      <circle cx={17.5} cy={8} r={1.4} fill={LAVA_HOT} />
      <circle cx={22.5} cy={8} r={1.4} fill={LAVA_HOT} />
    </Svg>
  );
}

/** A cluster of obsidian shards. */
export function Shards({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path
        d="M10 62L15 38L21 62Z M18 62L23 18L31 62Z M28 62L37 4L46 62Z M42 62L49 28L56 62Z"
        fill={GLASS}
      />
      <path
        d="M15 38L17 62H10Z M23 18L25 62H18Z M37 4L38 62H28Z M49 28L50 62H42Z"
        fill={ROCK_TOP}
      />
      <path
        d="M15 38L21 62M23 18L31 62M37 4L46 62M49 28L56 62"
        stroke={GLASS_SHINE}
        strokeWidth={1}
        strokeLinecap="round"
      />
      <path d="M8 62H58" stroke={LAVA} strokeWidth={2} strokeLinecap="round" opacity={0.8} />
    </Svg>
  );
}

/** An iron brazier full of fire. Width 0.9 of its height. */
export function Brazier({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 54 60" className={className} style={style}>
      <Tongue x={22} y={30} h={30} />
      <Tongue x={32} y={30} h={22} />
      <path d="M8 28H46L40 42H14Z" fill={IRON} />
      <path d="M12 30H42" stroke={LAVA_HOT} strokeWidth={1.4} />
      <path
        d="M20 42L14 60M34 42L40 60M27 42V60"
        stroke={IRON}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** A 120 × 32 strip of cracked crust with glowing seams, tiling side to side. */
export function Crust({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path d="M0 14L14 10L26 15L40 9L56 14L70 8L86 13L100 9L120 14V32H0Z" fill={ROCK} />
      <g className="fire-seam">
        <path
          d="M8 22L20 26L30 20L44 25M56 22L62 28L76 24L90 29M98 20L110 25L120 22M30 20L32 14M76 24L74 16"
          stroke={LAVA}
          strokeWidth={1.6}
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </Svg>
  );
}

/** Every motif, for the tests. */
export const FIRE_MOTIFS = {
  Basalt,
  LavaDrip,
  Flames,
  Salamander,
  Shards,
  Brazier,
  Crust,
} as const;
