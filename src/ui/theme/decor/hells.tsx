import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Nine Hells frame art: a hanging iron chain, signed contracts with wax seals, summoning sigils,
 * an imp, brass spikes and an iron grate glowing over the fires below. Colours come from
 * nine-hells.css variables. Sigils carry `hells-sigil` (they turn and pulse at full effects) and
 * the imp carries `hells-imp` (it bobs).
 */

const IRON = 'var(--hells-iron)';
const IRON_LIT = 'var(--hells-iron-lit)';
const BRASS = 'var(--hells-brass)';
const BRASS_DARK = 'var(--hells-brass-dark)';
const VELLUM = 'var(--hells-vellum)';
const VELLUM_EDGE = 'var(--hells-vellum-edge)';
const WRIT = 'var(--hells-writ)';
const WAX = 'var(--hells-wax)';
const WAX_LIT = 'var(--hells-wax-lit)';
const FIRE = 'var(--hells-fire)';
const SKIN = 'var(--hells-skin)';
const EYE = 'var(--hells-eye)';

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
      className={cx('hells-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Nine-pointed star {9/4} on a circle of radius r around (c, c). */
function starPath(c: number, r: number) {
  const points = Array.from({ length: 9 }, (_, i) => {
    const angle = ((-90 + ((i * 4) % 9) * 40) * Math.PI) / 180;
    return `${(c + r * Math.cos(angle)).toFixed(1)} ${(c + r * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
}

/** A 24 × 120 length of heavy chain, tiling down the column. */
export function Chain({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 24 120" className={className} style={style}>
      {[0, 60].map((y) => (
        <g key={y}>
          <rect
            x={4}
            y={y + 2}
            width={16}
            height={34}
            rx={8}
            fill="none"
            stroke={IRON}
            strokeWidth={5}
          />
          <rect
            x={4}
            y={y + 2}
            width={16}
            height={34}
            rx={8}
            fill="none"
            stroke={IRON_LIT}
            strokeWidth={1.2}
            strokeDasharray="10 30"
          />
          <rect x={9} y={y + 30} width={6} height={34} rx={3} fill={IRON} />
          <path d={`M11 ${y + 34}V${y + 60}`} stroke={IRON_LIT} strokeWidth={1} opacity={0.7} />
        </g>
      ))}
    </Svg>
  );
}

/** A signed contract hanging from a hook, sealed in red wax. Width 0.55 of its height. */
export function Contract({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 44 80" className={className} style={style}>
      <path d="M22 0V10" stroke={IRON} strokeWidth={2.4} />
      <path d="M17 10H27" stroke={IRON} strokeWidth={3} strokeLinecap="round" />
      <path
        d="M6 12H38V62C38 66 34 66 30 64C26 62 22 66 18 64C14 62 10 66 6 63Z"
        fill={VELLUM}
        stroke={VELLUM_EDGE}
        strokeWidth={1.2}
      />
      <path d="M4 10H40V15H4Z" fill={VELLUM_EDGE} />
      <path
        d="M11 22H33M11 27H30M11 32H33M11 37H26M11 42H31M11 47H22"
        stroke={WRIT}
        strokeWidth={1.3}
        strokeLinecap="round"
      />
      <path d="M12 54C16 50 18 57 22 52S28 54 31 51" stroke={WRIT} strokeWidth={1.4} fill="none" />
      <path d="M26 60L23 74L28 70L30 76L32 60Z" fill={WAX} />
      <circle cx={29} cy={59} r={6.5} fill={WAX} />
      <circle cx={29} cy={59} r={4} fill="none" stroke={WAX_LIT} strokeWidth={1} />
      <path d="M29 55.5V62.5M26 59H32" stroke={WAX_LIT} strokeWidth={1} />
    </Svg>
  );
}

/** A red wax seal pressed with a horned sigil. */
export function Seal({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path
        d="M32 6C38 6 41 10 46 11S56 15 56 22S60 30 58 36S56 46 50 50S42 58 34 58S24 56 18 52S8 44 7 37S4 26 9 20S18 10 24 8S28 6 32 6Z"
        fill={WAX}
      />
      <circle cx={32} cy={32} r={17} fill="none" stroke={WAX_LIT} strokeWidth={1.6} />
      <path
        d="M22 22C24 30 28 32 32 32S40 30 42 22M32 32V44M26 40H38"
        stroke={WAX_LIT}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

/** A glowing summoning sigil: two rings and a nine-pointed star. */
export function Sigil({ className, style }: MotifProps) {
  return (
    <Svg className={cx('hells-sigil', className)} style={style}>
      <g fill="none" stroke={FIRE} strokeLinecap="round">
        <circle cx={32} cy={32} r={29} strokeWidth={1.6} />
        <circle cx={32} cy={32} r={25} strokeWidth={0.9} strokeDasharray="2 3" />
        <path d={starPath(32, 22)} strokeWidth={1.2} />
        <circle cx={32} cy={32} r={6} strokeWidth={1.2} />
      </g>
    </Svg>
  );
}

/** A small imp with bat wings and a barbed tail. Width 1.4 of its height. */
export function Imp({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 70 50" className={cx('hells-imp', className)} style={style}>
      <path
        d="M30 20C24 10 14 6 2 8C8 12 10 16 8 22C14 20 18 22 20 28C24 24 28 24 30 26Z M40 20C46 10 56 6 68 8C62 12 60 16 62 22C56 20 52 22 50 28C46 24 42 24 40 26Z"
        fill={SKIN}
        opacity={0.85}
      />
      <path
        d="M35 12C40 12 42 16 41 21C44 24 44 32 40 36L41 44H37L35 39L33 44H29L30 36C26 32 26 24 29 21C28 16 30 12 35 12Z"
        fill={SKIN}
      />
      <path d="M30 13L28 6L33 11M40 13L42 6L37 11" fill={SKIN} />
      <path
        d="M38 36C46 40 50 46 56 42"
        stroke={SKIN}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M56 42L60 38L58 45Z" fill={SKIN} />
      <circle cx={32.5} cy={17} r={1.3} fill={EYE} />
      <circle cx={37.5} cy={17} r={1.3} fill={EYE} />
    </Svg>
  );
}

/** A row of brass spikes on an iron footing. */
export function Spikes({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path d="M8 60L14 22L20 60Z M22 60L30 6L38 60Z M40 60L47 18L54 60Z" fill={BRASS} />
      <path d="M14 22L14 60H8Z M30 6L30 60H22Z M47 18L47 60H40Z" fill={BRASS_DARK} />
      <path d="M4 56H60V64H4Z" fill={IRON} />
      <path d="M4 56H60" stroke={IRON_LIT} strokeWidth={1} />
    </Svg>
  );
}

/** A 120 × 32 iron grate with fire glowing through the bars, tiling side to side. */
export function Grate({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path d="M0 10H120V32H0Z" fill={FIRE} opacity={0.35} />
      <path d="M0 8H120V12H0Z M0 26H120V32H0Z" fill={IRON} />
      <path
        d="M4 8V32M16 8V32M28 8V32M40 8V32M52 8V32M64 8V32M76 8V32M88 8V32M100 8V32M112 8V32"
        stroke={IRON}
        strokeWidth={4}
      />
      <path d="M0 8.5H120" stroke={IRON_LIT} strokeWidth={1} />
    </Svg>
  );
}

/** Every motif, for the tests. */
export const HELLS_MOTIFS = {
  Chain,
  Contract,
  Seal,
  Sigil,
  Imp,
  Spikes,
  Grate,
} as const;
