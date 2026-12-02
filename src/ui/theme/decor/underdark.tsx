import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Underdark frame art: a dripstone column threaded with faerzress, stalactites, a spider on its
 * thread, a web, amethyst crystals and glowing mushrooms on a mossy cave floor. Colours come from
 * underdark.css variables. Glowing parts carry `under-glow` (they breathe at full effects) and
 * the spider carries `under-spider` (it rises and falls on its thread).
 */

const ROCK = 'var(--under-rock)';
const ROCK_LIT = 'var(--under-rock-lit)';
const VEIN = 'var(--under-vein)';
const CAP = 'var(--under-cap)';
const CAP_GLOW = 'var(--under-cap-glow)';
const STEM = 'var(--under-stem)';
const CRYSTAL = 'var(--under-crystal)';
const CRYSTAL_LIT = 'var(--under-crystal-lit)';
const SILK = 'var(--under-silk)';
const SPIDER = 'var(--under-spider)';
const EYE = 'var(--under-eye)';
const MOSS = 'var(--under-moss)';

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
      className={cx('under-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A 32 × 120 length of dripstone column with a faerzress vein, tiling down the column. */
export function Dripstone({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 32 120" className={className} style={style}>
      <path
        d="M8 0C6 14 9 22 7 34C5 44 4 50 7 60C10 70 6 80 7 92C8 104 6 112 8 120H24C26 110 23 102 25 90C27 78 22 70 25 60C28 50 26 42 25 32C24 20 27 12 24 0Z"
        fill={ROCK}
      />
      <path
        d="M8 0C6 14 9 22 7 34C5 44 4 50 7 60C10 70 6 80 7 92C8 104 6 112 8 120"
        stroke={ROCK_LIT}
        strokeWidth={1.4}
        fill="none"
      />
      <path
        d="M9 44C14 46 20 44 25 46M8 98C13 100 20 98 24 100"
        stroke={ROCK_LIT}
        strokeWidth={0.9}
        opacity={0.6}
        fill="none"
      />
      <g className="under-glow">
        <path
          d="M16 0C14 18 19 28 16 46C14 60 19 74 16 92C15 104 17 112 16 120M16 46C19 50 21 54 24 56"
          stroke={VEIN}
          strokeWidth={1.4}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </Svg>
  );
}

/** A cluster of stalactites, for hanging from the top. Width 0.6 of its height. */
export function Stalactites({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 48 80" className={className} style={style}>
      <path
        d="M0 0H48V6C46 8 44 8 42 10L38 46L34 10C30 10 28 8 26 9L22 76L18 10C14 10 12 8 8 10L5 34L2 8L0 6Z"
        fill={ROCK}
      />
      <path
        d="M18 10L22 76M34 10L38 46"
        stroke={ROCK_LIT}
        strokeWidth={1}
        fill="none"
        opacity={0.7}
      />
      <g className="under-glow">
        <circle cx={22} cy={78} r={1.6} fill={CAP_GLOW} />
        <path d="M24 14L22 40" stroke={VEIN} strokeWidth={1.1} strokeLinecap="round" />
      </g>
    </Svg>
  );
}

/** A spider hanging on its thread. Width 0.5 of its height. */
export function Spider({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 40 80" className={cx('under-spider', className)} style={style}>
      <path d="M20 0V52" stroke={SILK} strokeWidth={0.8} />
      <g>
        <path
          d="M17 56L8 50L4 54M17 58L6 58L2 64M23 56L32 50L36 54M23 58L34 58L38 64M17 61L9 66L7 74M23 61L31 66L33 74M18 63L13 72L13 78M22 63L27 72L27 78"
          stroke={SPIDER}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <ellipse cx={20} cy={55} rx={4} ry={4.4} fill={SPIDER} />
        <ellipse cx={20} cy={65} rx={6} ry={7.4} fill={SPIDER} stroke={VEIN} strokeWidth={0.6} />
        <path d="M18 62L20 66L22 62M18 68H22" stroke={VEIN} strokeWidth={0.9} fill="none" />
        <circle cx={18.6} cy={53.6} r={0.9} fill={EYE} />
        <circle cx={21.4} cy={53.6} r={0.9} fill={EYE} />
      </g>
    </Svg>
  );
}

/** A torn web in a corner of rock. */
export function Web({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <g stroke={SILK} strokeWidth={0.8} fill="none" opacity={0.75}>
        <path d="M2 2L60 8M2 2L50 30M2 2L30 52M2 2L8 60" />
        <path d="M20 4C22 10 18 14 14 18C10 22 8 18 4 20" />
        <path d="M36 6C38 16 32 24 24 30C18 36 10 32 6 38" />
        <path d="M52 7C52 22 42 34 30 44C22 50 12 48 7 54" />
      </g>
    </Svg>
  );
}

/** A spray of amethyst crystals. */
export function Amethyst({ className, style }: MotifProps) {
  return (
    <Svg className={cx('under-glow', className)} style={style}>
      <path
        d="M14 62L18 30L26 62Z M24 62L32 6L42 62Z M38 62L46 24L54 62Z M8 62L10 44L16 62Z"
        fill={CRYSTAL}
      />
      <path
        d="M18 30L20 62H14Z M32 6L35 62H24Z M46 24L48 62H38Z M10 44L12 62H8Z"
        fill={CRYSTAL_LIT}
        opacity={0.6}
      />
      <path d="M4 62H60" stroke={ROCK} strokeWidth={4} strokeLinecap="round" />
    </Svg>
  );
}

/** Tall glowing mushrooms. Width 0.8 of its height. */
export function Glowcaps({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 52 64" className={className} style={style}>
      <path
        d="M14 64C13 50 15 40 16 32H20C20 40 21 50 20 64Z M32 64C32 54 33 46 34 40H37C37 46 38 54 38 64Z M44 64C44 58 45 54 45 50H47C47 54 48 58 48 64Z"
        fill={STEM}
      />
      <g className="under-glow">
        <path d="M4 34C4 22 32 22 32 34C24 31 12 31 4 34Z" fill={CAP} />
        <path d="M24 42C24 33 47 33 47 42C40 40 31 40 24 42Z" fill={CAP} />
        <path d="M39 51C39 45 52 45 52 51C48 50 43 50 39 51Z" fill={CAP} />
        <path
          d="M8 31C12 27 20 26 26 28"
          stroke={CAP_GLOW}
          strokeWidth={1.2}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </Svg>
  );
}

/** A 120 × 32 strip of cave floor rubble with glowing moss, tiling side to side. */
export function CaveFloor({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path
        d="M0 16C8 12 14 14 20 12C28 10 32 16 40 14C48 12 54 10 62 13C70 16 76 11 84 12C92 13 98 16 106 13C112 11 116 13 120 16V32H0Z"
        fill={ROCK}
      />
      <path
        d="M10 22C14 20 18 22 22 20M48 24C54 22 58 24 62 22M88 22C92 20 98 22 102 21"
        stroke={ROCK_LIT}
        strokeWidth={1}
        opacity={0.6}
        fill="none"
      />
      <g className="under-glow">
        <path
          d="M2 16C6 14 10 15 14 14M36 15C40 13 44 14 48 13M70 15C74 13 78 14 82 13M104 14C108 12 112 13 116 14"
          stroke={MOSS}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </Svg>
  );
}

/** Every motif, for the tests. */
export const UNDERDARK_MOTIFS = {
  Dripstone,
  Stalactites,
  Spider,
  Web,
  Amethyst,
  Glowcaps,
  CaveFloor,
} as const;
