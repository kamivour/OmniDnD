import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../cx';
import type { MotifProps } from './frame';

/**
 * Icewind Dale frame art: a birch trunk, icicles, snow-laden pine boughs, a snowy owl, a howling
 * wolf, a rune stone and big snow crystals. Colours come from icewind-dale.css variables.
 * Crystals carry `ice-crystal` (they turn slowly at full effects) and runes carry `ice-rune`
 * (they glow).
 */

const BARK = 'var(--ice-bark)';
const BARK_MARK = 'var(--ice-bark-mark)';
const SNOW = 'var(--ice-snow)';
const ICE = 'var(--ice-icicle)';
const ICE_SHINE = 'var(--ice-shine)';
const PINE = 'var(--ice-pine)';
const SHADOW = 'var(--ice-shadow)';
const STONE = 'var(--ice-stone)';
const RUNE = 'var(--ice-rune)';
const EYE = 'var(--ice-eye)';
const WOLF = 'var(--ice-wolf)';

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
      className={cx('ice-motif', className)}
      style={style}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A 30 × 120 length of birch trunk, tiling down the column. */
export function Birch({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 30 120" className={className} style={style}>
      <path d="M8 0H22V120H8Z" fill={BARK} />
      <path
        d="M8 14H15V16H8Z M16 30H22V33H17Z M8 52H13V54H8Z M18 68H22V70H18Z M8 86H16V89H8Z M15 104H22V106H15Z"
        fill={BARK_MARK}
      />
      <path
        d="M22 40C26 38 28 34 30 30M8 96C4 94 2 90 0 86"
        stroke={BARK_MARK}
        strokeWidth={1.4}
        fill="none"
      />
    </Svg>
  );
}

/** A row of icicles for hanging from the top. Width 1.4 of its height. */
export function Icicles({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 70 50" className={className} style={style}>
      <path d="M0 0H70V6C60 8 50 6 40 8S20 6 0 8Z" fill={SNOW} />
      <path
        d="M4 7L8 30L12 7Z M14 7L17 22L20 7Z M22 8L27 46L32 8Z M34 8L37 26L40 8Z M43 7L47 36L51 7Z M54 7L57 20L60 7Z M62 7L65 28L68 7Z"
        fill={ICE}
      />
      <path
        d="M25 10L27 38M45 10L47 30M6 10L8 24"
        stroke={ICE_SHINE}
        strokeWidth={1}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** A six-armed snow crystal. */
export function Crystal({ className, style }: MotifProps) {
  const arms = [0, 60, 120, 180, 240, 300];
  return (
    <Svg className={className} style={style}>
      <g className="ice-crystal" style={{ transformOrigin: '32px 32px' }}>
        {arms.map((a) => (
          <g key={a} transform={`rotate(${a} 32 32)`}>
            <path
              d="M32 32V6M32 14L26 9M32 14L38 9M32 22L27 18M32 22L37 18"
              stroke={SNOW}
              strokeWidth={2}
              strokeLinecap="round"
              fill="none"
            />
          </g>
        ))}
        <circle cx={32} cy={32} r={3.5} fill={ICE_SHINE} />
      </g>
    </Svg>
  );
}

/** A pine bough heavy with snow, reaching in from the edge. Width 1.5 of its height. */
export function Bough({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 90 60" className={className} style={style}>
      <path
        d="M-2 34C26 30 50 28 88 22"
        stroke={SHADOW}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M10 33L4 46L16 34L14 50L24 33L26 48L34 31L38 46L44 30L50 44L54 28L62 42L64 27L74 38L76 25L86 32L86 22L74 18L72 26L64 14L60 27L52 12L48 28L40 14L36 30L28 16L24 31L16 18Z"
        fill={PINE}
      />
      <path
        d="M14 20C22 14 32 16 36 20C44 12 56 12 60 16C68 10 80 12 84 20C76 22 66 24 56 24C46 26 30 26 14 20Z"
        fill={SNOW}
      />
    </Svg>
  );
}

/** A snowy owl perched, watching. */
export function Owl({ className, style }: MotifProps) {
  return (
    <Svg className={className} style={style}>
      <path
        d="M20 22C20 12 26 6 32 6C38 6 44 12 44 22C48 30 48 42 42 50C38 54 26 54 22 50C16 42 16 30 20 22Z"
        fill={SNOW}
      />
      <path d="M22 14L19 8L26 11M42 14L45 8L38 11" fill={SNOW} />
      <circle cx={27} cy={20} r={4} fill={EYE} />
      <circle cx={37} cy={20} r={4} fill={EYE} />
      <circle cx={27} cy={20} r={1.8} fill={SHADOW} />
      <circle cx={37} cy={20} r={1.8} fill={SHADOW} />
      <path d="M32 23L30 27L32 29L34 27Z" fill={SHADOW} />
      <path
        d="M26 36L28 34M34 38L36 36M28 44L30 42M38 44L40 42M24 30L26 28"
        stroke={SHADOW}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <path d="M14 54H50" stroke={SHADOW} strokeWidth={4} strokeLinecap="round" />
    </Svg>
  );
}

/** A wolf howling at the sky. Width 1.1 of its height. */
export function Wolf({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 66 60" className={className} style={style}>
      <path
        d="M12 60C10 50 12 40 18 34C20 26 22 20 26 14L22 4L30 10L34 2L36 12C40 14 42 16 44 20L52 22L46 26C46 32 44 36 40 40C44 46 46 52 46 60H38C38 54 36 50 32 48C28 50 24 54 22 60Z"
        fill={WOLF}
      />
      <path d="M12 60C6 58 2 54 2 48C6 52 10 52 14 50Z" fill={WOLF} />
    </Svg>
  );
}

/** A standing rune stone capped with snow. Width 0.7 of its height. */
export function RuneStone({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 35 50" className={className} style={style}>
      <path d="M5 50L3 16C3 8 10 2 18 2C26 2 32 8 32 16L30 50Z" fill={STONE} />
      <path d="M4 14C6 6 12 2 18 2C25 2 31 6 32 14C26 10 22 12 18 9C13 12 9 10 4 14Z" fill={SNOW} />
      <g className="ice-rune">
        <path
          d="M17 18V34M17 22L22 18M17 26L12 22M12 38L22 44M22 38L12 44"
          stroke={RUNE}
          strokeWidth={1.8}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </Svg>
  );
}

/** A 120 × 32 strip of snowdrift, tiling side to side. */
export function Drift({ className, style }: MotifProps) {
  return (
    <Svg view="0 0 120 32" className={className} style={style}>
      <path d="M0 18C14 12 26 16 40 14S64 8 80 13S104 18 120 14V32H0Z" fill={SNOW} />
      <path d="M0 24C20 20 40 24 60 22S100 18 120 22V32H0Z" fill={ICE} opacity={0.5} />
    </Svg>
  );
}

/** Every motif, for the tests. */
export const ICEWIND_MOTIFS = {
  Birch,
  Icicles,
  Crystal,
  Bough,
  Owl,
  Wolf,
  RuneStone,
  Drift,
} as const;
