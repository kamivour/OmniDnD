import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Shadowfell frame art: a dead trunk brushed in ink and rimmed by pale light, ravens, a wraith,
 * a cracked mirror on a chain, grey feathers, an hourglass and withered lilies in the mist.
 * Colours come from shadowfell.css variables. The wraith carries `shade-wraith` (it drifts and
 * fades at full effects) and the mirror carries `shade-mirror` (it glints).
 */

const INK = 'var(--shade-ink)';
const RIM = 'var(--shade-rim)';
const PALE = 'var(--shade-pale)';
const MIST = 'var(--shade-mist)';
const EYE = 'var(--shade-eye)';
const GLASS = 'var(--shade-glass)';
const SHINE = 'var(--shade-shine)';
const SAND = 'var(--shade-sand)';
const GHOST = 'var(--shade-ghost)';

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
      className={cx('shade-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A 30 × 120 length of dead trunk in ink with a pale rim of light, tiling down the column. */
export function Trunk({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 30 120" className={className} style={style}>
      <path
        d="M6 0C5 18 8 34 5 52C3 68 8 84 6 100C5.5 108 6 114 6 120H24C24 112 25 102 23 92C21 78 26 64 24 48C23 32 25 16 24 0Z"
        fill={INK}
      />
      <path
        d="M6 0C5 18 8 34 5 52C3 68 8 84 6 100C5.5 108 6 114 6 120"
        stroke={RIM}
        strokeWidth={1.2}
        fill="none"
        opacity={0.8}
      />
      <path
        d="M23 40C26 36 28 30 30 26M6 84C3 82 1 78 0 74"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M12 20C14 24 13 30 15 34M17 70C16 76 18 82 16 88"
        stroke={RIM}
        strokeWidth={0.7}
        fill="none"
        opacity={0.35}
      />
    </Svg>
  );
}

/** A raven perched and watching, one pale eye. */
export function Raven({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path
        d="M12 40C10 30 16 22 26 20C28 13 34 9 41 11C45 12 48 15 49 19L58 21L49 24C50 32 47 40 40 46L50 60L44 60L36 50L30 52L28 60L24 60L25 50C17 49 13 45 12 40Z"
        fill={INK}
      />
      <path
        d="M26 20C30 18 36 18 40 22C44 28 42 36 36 42"
        stroke={RIM}
        strokeWidth={1}
        fill="none"
        opacity={0.7}
      />
      <path d="M14 42C10 46 6 52 4 58C10 54 16 50 20 48Z" fill={INK} />
      <circle cx={42} cy={17} r={1.8} fill={EYE} />
    </Svg>
  );
}

/** A hooded wraith trailing off into wisps. Width 0.6 of its height. */
export function Wraith({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 48 80" className={cx('shade-wraith', className)} style={style}>
      <path
        d="M24 4C33 4 38 12 38 22C38 30 42 36 44 44C46 54 40 60 38 68C36 74 32 76 30 80C28 74 26 72 24 76C22 72 20 70 17 76C15 70 12 66 9 62C5 54 4 46 8 40C10 34 10 28 10 22C10 12 15 4 24 4Z"
        fill={GHOST}
      />
      <path d="M15 22C16 14 32 14 33 22C33 32 28 38 24 40C20 38 15 32 15 22Z" fill={INK} />
      <circle cx={21} cy={24} r={0.8} fill={EYE} opacity={0.55} />
      <circle cx={27} cy={24} r={0.8} fill={EYE} opacity={0.55} />
      <path
        d="M8 44C2 46 0 52 2 56M40 44C46 46 48 52 46 56"
        stroke={GHOST}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

/** A cracked hand mirror hanging on a fine chain. Width 0.5 of its height. */
export function Mirror({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 40 80" className={cx('shade-mirror', className)} style={style}>
      <path d="M20 0V14" stroke={RIM} strokeWidth={1.2} strokeDasharray="2 1.5" />
      <ellipse cx={20} cy={34} rx={14} ry={18} fill={INK} />
      <ellipse cx={20} cy={34} rx={11} ry={15} fill={GLASS} />
      <path
        d="M14 24L20 32L17 40L22 46M20 32L27 28M20 32L25 38"
        stroke={SHINE}
        strokeWidth={0.9}
        fill="none"
      />
      <path
        d="M12 28C13 24 15 22 17 21"
        stroke={SHINE}
        strokeWidth={1.6}
        strokeLinecap="round"
        fill="none"
        opacity={0.7}
      />
      <path d="M17 51H23L22 76C22 79 18 79 18 76Z" fill={INK} />
      <path d="M17 51H23" stroke={RIM} strokeWidth={1} />
    </Svg>
  );
}

/** A long grey feather. Width 0.35 of its height. */
export function Feather({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 28 80" className={className} style={style}>
      <path
        d="M14 2C22 12 24 30 22 46C21 56 18 64 15 70L13 70C10 62 6 52 6 40C6 26 8 12 14 2Z"
        fill={PALE}
        opacity={0.7}
      />
      <path
        d="M10 30L6 28M10 40L5 40M18 26L23 22M18 38L23 36M17 50L22 50"
        stroke={INK}
        strokeWidth={1}
        opacity={0.6}
      />
      <path
        d="M14 4C15 28 15 52 14 78"
        stroke={INK}
        strokeWidth={1.2}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

/** An hourglass, its sand nearly run out. Width 0.6 of its height. */
export function Hourglass({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 40 64" className={className} style={style}>
      <path d="M8 4H32V8H8Z M8 56H32V60H8Z" fill={INK} />
      <path
        d="M10 8C10 22 18 26 18 32C18 38 10 42 10 56H30C30 42 22 38 22 32C22 26 30 22 30 8Z"
        fill={GLASS}
        opacity={0.75}
      />
      <path d="M14 14H26C24 20 21 23 20 24C19 23 16 20 14 14Z" fill={SAND} />
      <path d="M20 32V48" stroke={SAND} strokeWidth={0.8} />
      <path d="M12 56C14 48 26 48 28 56Z" fill={SAND} />
      <path
        d="M10 8C10 22 18 26 18 32C18 38 10 42 10 56"
        stroke={SHINE}
        strokeWidth={0.9}
        fill="none"
        opacity={0.6}
      />
      <path d="M6 4V60M34 4V60" stroke={INK} strokeWidth={2.4} />
    </Svg>
  );
}

/** Withered white lilies bowing on their stems. Width 0.8 of its height. */
export function Lilies({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 52 64" className={className} style={style}>
      <path
        d="M16 64C16 44 20 30 28 22M30 64C30 48 34 36 42 30M24 64C22 52 14 46 8 44"
        stroke={INK}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M28 22C24 22 22 26 22 30C25 28 27 30 28 34C29 30 32 28 34 30C34 26 32 22 28 22Z"
        fill={PALE}
        opacity={0.85}
      />
      <path
        d="M42 30C39 30 37 33 37 36C39 35 41 36 42 39C43 36 45 35 47 36C47 33 45 30 42 30Z"
        fill={PALE}
        opacity={0.7}
      />
      <path
        d="M8 44C6 46 6 50 8 52C9 50 11 50 12 51C12 48 11 45 8 44Z"
        fill={PALE}
        opacity={0.55}
      />
      <path
        d="M18 50C12 46 10 40 12 36C16 40 18 44 18 50Z M32 52C38 48 40 42 38 38C34 42 32 46 32 52Z"
        fill={INK}
      />
    </Svg>
  );
}

/** A 120 × 32 strip of low mist over dead grass, tiling side to side. */
export function Mist({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path
        d="M4 32L6 20L8 32M14 32L17 16L19 32M30 32L31 22L33 32M46 32L49 14L50 32M62 32L64 20L66 32M80 32L82 18L84 32M96 32L99 22L100 32M110 32L113 16L115 32"
        fill={INK}
      />
      <path d="M0 22C20 16 40 24 60 20S100 16 120 22V32H0Z" fill={MIST} />
      <path d="M0 28C24 24 44 30 64 26S104 24 120 28V32H0Z" fill={MIST} />
    </Svg>
  );
}

/** Every motif, for the tests. */
export const SHADOWFELL_MOTIFS = {
  Trunk,
  Raven,
  Wraith,
  Mirror,
  Feather,
  Hourglass,
  Lilies,
  Mist,
} as const;
