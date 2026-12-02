import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Barovia frame art: near-black silhouettes (wrought iron, bare wood, a crow, bats, gravestones)
 * lit by candle and lantern flames. Colours come from barovia.css variables. Flames carry the
 * `barovia-flame` class, which flickers at the full effect level only.
 */

const IRON = 'var(--barovia-iron)';
const RIM = 'var(--barovia-rim)';
const FLAME = 'var(--barovia-flame)';
const CORE = 'var(--barovia-flame-core)';
const GLOW = 'var(--barovia-glow)';
const WAX = 'var(--barovia-wax)';
const STONE = 'var(--barovia-stone)';
const ROSE = 'var(--barovia-rose)';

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
      className={cx('barovia-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A flame with its glow; flickers at full effects. */
function Flame({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g className="barovia-flame" style={{ transformOrigin: `${x}px ${y + 6 * size}px` }}>
      <circle cx={x} cy={y} r={11 * size} fill={GLOW} />
      <path
        d={`M${x} ${y - 7 * size}C${x + 3.5 * size} ${y - 2 * size} ${x + 3.5 * size} ${y + 4 * size} ${x} ${y + 5 * size}C${x - 3.5 * size} ${y + 4 * size} ${x - 3.5 * size} ${y - 2 * size} ${x} ${y - 7 * size}Z`}
        fill={FLAME}
      />
      <ellipse cx={x} cy={y + 1.5 * size} rx={1.4 * size} ry={2.6 * size} fill={CORE} />
    </g>
  );
}

/** A 28 × 120 length of wrought-iron bar with a scroll, tiling down the column. */
export function IronBar({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 28 120" className={className} style={style}>
      <rect x={12} y={0} width={4} height={120} fill={IRON} />
      <rect x={12.6} y={0} width={1} height={120} fill={RIM} />
      <path
        d="M14 46C6 46 4 54 9 58C13 61 17 57 14 54M14 74C22 74 24 66 19 62C15 59 11 63 14 66"
        fill="none"
        stroke={IRON}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <rect x={10} y={58} width={8} height={4} rx={1} fill={IRON} />
    </Svg>
  );
}

/** A lantern on a short chain, for hanging from the top. Width 0.5 of its height. */
export function Lantern({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 32 64" className={className} style={style}>
      <path d="M16 0V18" stroke={IRON} strokeWidth={1.6} strokeDasharray="3 1.5" />
      <path d="M10 22L16 17L22 22Z" fill={IRON} />
      <Flame x={16} y={37} size={0.9} />
      <path
        d="M9 22H23V25H22V48H23V51H9V48H10V25H9Z M12 26V47H20V26Z"
        fill={IRON}
        fillRule="evenodd"
      />
      <path d="M16 26V47M12 36H20" stroke={IRON} strokeWidth={0.8} />
      <path d="M11 51L16 56L21 51Z" fill={IRON} />
    </Svg>
  );
}

/** A gnarled bare branch reaching in from the edge. Width 1.6 of its height. */
export function Branch({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 96 60" className={className} style={style}>
      <g fill="none" stroke={IRON} strokeLinecap="round" strokeLinejoin="round">
        <path d="M-4 40C18 38 34 34 50 26C62 20 74 18 92 10" strokeWidth={5} />
        <path
          d="M22 37C26 28 24 20 30 12M44 29C52 34 60 44 72 46M60 21C64 14 62 8 68 2M74 17C80 22 88 22 94 26"
          strokeWidth={2.4}
        />
        <path
          d="M30 12C27 8 28 4 25 1M72 46C78 46 82 50 86 54M27 22C21 20 18 15 13 14"
          strokeWidth={1.3}
        />
      </g>
    </Svg>
  );
}

/** A crow on a perch, looking out. */
export function Crow({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path
        d="M14 34C18 26 26 22 34 23L40 17C44 15 48 16 50 19L58 20L50 23C51 28 49 34 44 38L48 52L44 52L40 41C34 44 26 44 20 41L6 48Z"
        fill={IRON}
      />
      <circle cx={45} cy={20} r={1.2} fill={CORE} />
      <path
        d="M41 41L39 52M45 52H49M37 52H41"
        stroke={IRON}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** A bat in flight. Width 2 of its height. */
export function Bat({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 64 32" className={className} style={style}>
      <path
        d="M32 12C30 9 30 7 31 5L32 8L33 5C34 7 34 9 32 12C38 8 46 4 62 6C56 9 54 13 55 18C50 15 44 16 41 21C38 18 35 18 32 22C29 18 26 18 23 21C20 16 14 15 9 18C10 13 8 9 2 6C18 4 26 8 32 12Z"
        fill={IRON}
      />
    </Svg>
  );
}

/** A wilted red rose on a thorny stem. */
export function Rose({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path
        d="M30 62C32 50 30 40 34 30M31 50L26 47M33 41L38 39"
        fill="none"
        stroke={IRON}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path d="M26 47C20 46 18 42 19 38C24 39 27 43 26 47Z" fill={IRON} />
      <path d="M24 22C24 14 30 10 36 12C43 14 44 22 40 27C36 31 28 31 24 22Z" fill={ROSE} />
      <path
        d="M29 16C33 14 38 17 37 21C36 24 32 25 30 22M33 13C30 18 31 25 37 27"
        fill="none"
        stroke={IRON}
        strokeWidth={1}
        opacity={0.6}
      />
      <path d="M26 26C22 30 24 34 28 33M40 27C44 30 43 34 39 33" fill={IRON} />
    </Svg>
  );
}

/** Three church candles of different heights, dripping wax. Width 1.2 of its height. */
export function Candles({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 48 40" className={className} style={style}>
      <Flame x={12} y={9} size={0.55} />
      <Flame x={25} y={4} size={0.6} />
      <Flame x={37} y={14} size={0.5} />
      <path d="M8 14H16V40H8Z M21 9H29V40H21Z M33.5 19H40.5V40H33.5Z" fill={WAX} />
      <path
        d="M8 14C8 18 10 18 10 22C10 18 12 17 12 15M21 9C21 14 23 13 23 18M29 9C29 12 27 12 27 16M33.5 19C33.5 22 35 22 35 25"
        fill={WAX}
        stroke={WAX}
        strokeWidth={1.2}
      />
      <path d="M12 14V12M25 9V6.5M37 19V16.5" stroke={IRON} strokeWidth={0.8} />
      <path d="M4 40H44" stroke={IRON} strokeWidth={3} />
    </Svg>
  );
}

/** A leaning gravestone with a worn cross. Width 0.8 of its height. */
export function Gravestone({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 40 50" className={className} style={style}>
      <path d="M6 50V18C6 8 13 3 20 3C27 3 34 8 34 18V50Z" fill={STONE} />
      <path
        d="M20 13V33M13 20H27"
        stroke={IRON}
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.7}
      />
      <path d="M9 40C12 38 14 41 17 39" stroke={IRON} strokeWidth={1} fill="none" opacity={0.5} />
    </Svg>
  );
}

/** A 120 × 32 strip of dark earth with dead grass, tiling side to side. */
export function Earth({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path
        d="M0 22C10 20 18 23 28 21S48 18 60 21S84 24 96 20S112 20 120 22V32H0Z M6 22L4 12L9 21M30 21L33 9L34 21M52 20L49 13L55 20M78 22L82 10L82 22M101 20L98 14L104 20M114 22L117 15L118 22"
        fill={IRON}
      />
    </Svg>
  );
}

/** Every motif, for the tests. */
export const BAROVIA_MOTIFS = {
  IronBar,
  Lantern,
  Branch,
  Crow,
  Bat,
  Rose,
  Candles,
  Gravestone,
  Earth,
} as const;
