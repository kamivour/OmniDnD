import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Feywild frame art: a twisting vine, drooping wisteria, iridescent butterflies, bluebells and
 * glowing mushrooms. Colours come from feywild.css variables. Butterfly wings carry
 * `fey-wings` (they beat at full effects) and glows carry `fey-glow` (they pulse).
 */

const VINE = 'var(--fey-vine)';
const LEAF = 'var(--fey-leaf)';
const LEAF_2 = 'var(--fey-leaf-2)';
const PETAL = (tone: number) => `var(--fey-petal-${tone})`;
const WING = (tone: number) => `var(--fey-wing-${tone})`;
const BODY = 'var(--fey-body)';
const STEM = 'var(--fey-stem)';
const CAP = (tone: number) => `var(--fey-cap-${tone})`;
const GLOW = (tone: number) => `var(--fey-glow-${tone})`;
const DOT = 'var(--fey-dot)';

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
      className={cx('fey-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A 40 × 120 length of twisting vine with leaves, tiling down the column. */
export function FeyVine({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 40 120" className={className} style={style}>
      <path
        d="M20 0C32 20 8 40 20 60S32 100 20 120"
        fill="none"
        stroke={VINE}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <path d="M20 60C8 40 32 20 20 0" fill="none" stroke={VINE} strokeWidth={1.2} opacity={0.6} />
      <path d="M24 22C32 16 38 18 39 24C33 28 27 27 24 22Z" fill={LEAF} />
      <path d="M16 46C8 40 2 42 1 48C7 52 13 51 16 46Z" fill={LEAF_2} />
      <path d="M24 82C32 76 38 78 39 84C33 88 27 87 24 82Z" fill={LEAF_2} />
      <path d="M16 104C8 98 2 100 1 106C7 110 13 109 16 104Z" fill={LEAF} />
      <circle cx={27} cy={38} r={2.2} fill={PETAL(2)} />
      <circle cx={13} cy={92} r={2} fill={PETAL(3)} />
    </Svg>
  );
}

/** A drooping wisteria cluster on a short stem. Width 0.4 of its height. */
export function Wisteria({ tone = 1, className, style }: MotifProps) {
  const petals: [number, number, number, number][] = [
    [16, 14, 7, 1],
    [10, 23, 6, 2],
    [21, 25, 6, 3],
    [14, 33, 5.5, 1],
    [20, 41, 5, 2],
    [12, 46, 4.5, 3],
    [17, 54, 4, 1],
    [14, 61, 3, 2],
    [16, 68, 2.2, 3],
  ];
  return (
    <Svg view="0 0 32 80" className={className} style={style}>
      <path d="M16 0V10" stroke={VINE} strokeWidth={1.6} />
      <path d="M16 6C10 2 5 4 4 9C9 11 13 10 16 6Z" fill={LEAF} />
      <g className="fey-glow">
        <ellipse cx={16} cy={40} rx={14} ry={34} fill={GLOW(1)} />
      </g>
      {petals.map(([x, y, r, t], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={PETAL(((t + tone - 2) % 3) + 1)} />
      ))}
    </Svg>
  );
}

/** A butterfly, wings open. Width 1.2 of its height. */
export function Butterfly({ tone = 1, className, style }: MotifProps) {
  const other = (tone % 2) + 1;
  return (
    <Svg view="0 0 48 40" className={className} style={style}>
      <g className="fey-wings" style={{ transformOrigin: '24px 20px' }}>
        <path d="M23 18C16 4 4 2 2 10C1 17 10 20 23 19Z" fill={WING(tone)} />
        <path d="M25 18C32 4 44 2 46 10C47 17 38 20 25 19Z" fill={WING(tone)} />
        <path d="M23 21C12 22 6 30 10 35C14 38 20 32 23 23Z" fill={WING(other)} />
        <path d="M25 21C36 22 42 30 38 35C34 38 28 32 25 23Z" fill={WING(other)} />
        <circle cx={10} cy={11} r={2} fill={DOT} />
        <circle cx={38} cy={11} r={2} fill={DOT} />
      </g>
      <path d="M24 12V30" stroke={BODY} strokeWidth={2.4} strokeLinecap="round" />
      <path
        d="M24 12C22 8 20 6 18 5M24 12C26 8 28 6 30 5"
        fill="none"
        stroke={BODY}
        strokeWidth={0.9}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** A stem of bluebells nodding to one side. */
export function Bluebells({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path
        d="M30 64C30 44 32 26 42 12"
        fill="none"
        stroke={STEM}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path d="M30 56C20 50 14 52 12 58C18 60 25 60 30 56Z" fill={LEAF} />
      {(
        [
          [42, 12],
          [37, 22],
          [33, 33],
          [31, 44],
        ] as const satisfies readonly (readonly [number, number])[]
      ).map(([x, y], i) => (
        <g key={i}>
          <path
            d={`M${x} ${y}C${x - 4} ${y} ${x - 6} ${y + 2} ${x - 6} ${y + 4}`}
            stroke={STEM}
            strokeWidth={1.2}
            fill="none"
          />
          <path
            d={`M${x - 11} ${y + 5}C${x - 11} ${y + 1} ${x - 2} ${y + 1} ${x - 2} ${y + 5}L${x - 1} ${y + 11}L${x - 4} ${y + 9}L${x - 6.5} ${y + 12}L${x - 9} ${y + 9}L${x - 12} ${y + 11}Z`}
            fill={PETAL((i % 3) + 1)}
          />
        </g>
      ))}
    </Svg>
  );
}

/** A clump of glowing mushrooms. Width 1.25 of its height. */
export function Mushrooms({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 50 40" className={className} style={style}>
      <g className="fey-glow">
        <circle cx={18} cy={18} r={18} fill={GLOW(2)} />
        <circle cx={36} cy={26} r={13} fill={GLOW(3)} />
      </g>
      <path d="M16 40V20M35 40V28M8 40V32" stroke={STEM} strokeWidth={4} strokeLinecap="round" />
      <path d="M3 21C3 9 29 9 29 21Z" fill={CAP(1)} />
      <path d="M26 29C26 21 44 21 44 29Z" fill={CAP(2)} />
      <path d="M2 33C2 27 14 27 14 33Z" fill={CAP(3)} />
      <circle cx={10} cy={16} r={1.6} fill={DOT} />
      <circle cx={17} cy={13} r={1.3} fill={DOT} />
      <circle cx={22} cy={17} r={1.4} fill={DOT} />
      <circle cx={33} cy={25} r={1.1} fill={DOT} />
    </Svg>
  );
}

/** A 120 × 32 strip of ferny grass, tiling side to side. */
export function Ferns({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path
        d="M0 32V26C6 24 8 16 6 10C12 16 14 22 12 28C18 22 20 14 26 8C26 16 22 24 20 30C28 26 32 18 38 16C36 24 32 28 30 32Z M40 32C44 24 44 16 52 8C52 18 50 24 48 32Z M54 32C58 26 62 20 70 18C68 24 64 28 62 32Z M70 32C72 22 78 14 86 10C84 20 80 26 78 32Z M86 32C90 26 94 20 102 16C100 24 96 28 94 32Z M100 32C104 22 110 16 118 12C116 22 112 28 110 32H120V32Z"
        fill={LEAF_2}
      />
    </Svg>
  );
}

/** Every motif, for the tests. */
export const FEYWILD_MOTIFS = {
  FeyVine,
  Wisteria,
  Butterfly,
  Bluebells,
  Mushrooms,
  Ferns,
} as const;
