import { useEffect, useState, type ComponentType, type CSSProperties } from 'react';
import { useLocation } from 'react-router';
import { useActiveTheme, useFxLevel } from '../../hooks/useTheme';
import {
  Daisy,
  Grass,
  Leaf,
  Octa,
  Puff,
  StarFlower,
  Vine,
  type BloomTone,
  type MotifProps,
} from './motifs';
import { gardenColumn, MAX_COLUMN } from './garden';

interface Bit {
  Motif: ComponentType<MotifProps>;
  tone?: BloomTone;
  /** Height on the screen, in percent. */
  top: number;
  /** Offset from the vine, in px at full column width. */
  dx: number;
  size: number;
  turn: number;
}

const LEFT: Bit[] = [
  { Motif: Daisy, tone: 1, top: 9, dx: 6, size: 60, turn: -8 },
  { Motif: Leaf, top: 19, dx: 34, size: 32, turn: 15 },
  { Motif: Puff, tone: 2, top: 28, dx: -6, size: 48, turn: 0 },
  { Motif: StarFlower, tone: 4, top: 43, dx: 12, size: 52, turn: 12 },
  { Motif: Leaf, top: 53, dx: -26, size: 30, turn: -100 },
  { Motif: Octa, tone: 3, top: 61, dx: 2, size: 56, turn: -6 },
  { Motif: Daisy, tone: 5, top: 76, dx: 16, size: 44, turn: 10 },
];

const RIGHT: Bit[] = [
  { Motif: Octa, tone: 2, top: 12, dx: 4, size: 54, turn: 8 },
  { Motif: Daisy, tone: 3, top: 27, dx: 14, size: 48, turn: -10 },
  { Motif: Leaf, top: 37, dx: -24, size: 30, turn: -95 },
  { Motif: StarFlower, tone: 5, top: 47, dx: 0, size: 50, turn: -14 },
  { Motif: Puff, tone: 3, top: 62, dx: 16, size: 44, turn: 0 },
  { Motif: Daisy, tone: 1, top: 75, dx: -4, size: 54, turn: 6 },
];

/** Low flowers that sit on the grass, from the outer edge in. */
const GROUND: Bit[] = [
  { Motif: StarFlower, tone: 2, top: 0, dx: 0, size: 30, turn: -10 },
  { Motif: Daisy, tone: 1, top: 0, dx: 0, size: 34, turn: 6 },
];

const VINE_W = 44;
const VINE_H = 132;
const VINES = 12;
const GRASS_W = 96;

/** Free px between the hub content and each window edge, kept up to date. */
function useSideRoom(): number {
  const { pathname } = useLocation();
  const [room, setRoom] = useState(0);
  useEffect(() => {
    const measure = () => {
      const main = document.getElementById('hub-workspace');
      if (!main) return setRoom(0);
      const box = main.getBoundingClientRect();
      setRoom(Math.floor(Math.min(box.left, document.documentElement.clientWidth - box.right)));
    };
    // Fires once on observe, then whenever the page reflows (route change, resize, content).
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    return () => watch.disconnect();
  }, [pathname]);
  return room;
}

function Side({ width, bits, right }: { width: number; bits: Bit[]; right?: boolean }) {
  const scale = Math.max(0.7, width / MAX_COLUMN);
  const vine = width * 0.3;
  const center = vine + VINE_W / 2;
  return (
    <div className={right ? 'bloom-side bloom-side-right' : 'bloom-side'} style={{ width }}>
      <div className="bloom-vine" style={{ left: vine }}>
        {Array.from({ length: VINES }, (_, i) => (
          <Vine key={i} style={{ width: VINE_W, height: VINE_H }} />
        ))}
      </div>
      {bits.map(({ Motif, tone, top, dx, size, turn }, i) => {
        const px = size * scale;
        return (
          <div
            key={i}
            className="bloom-bit"
            style={
              {
                top: `${top}%`,
                left: center + dx * scale - px / 2,
                width: px,
                height: px,
                '--i': i + (right ? 7 : 0),
                '--turn': `${turn}deg`,
              } as CSSProperties
            }
          >
            <Motif tone={tone} />
          </div>
        );
      })}
      <div className="bloom-ground">
        {Array.from({ length: Math.ceil(width / GRASS_W) }, (_, i) => (
          <Grass key={i} style={{ width: GRASS_W, height: GRASS_W / 3 }} />
        ))}
        {GROUND.map(({ Motif, tone, size, turn }, i) => (
          <div
            key={i}
            className="bloom-bit bloom-bit-ground"
            style={
              {
                left: 8 + i * (width * 0.45),
                width: size,
                height: size,
                '--i': i + 3,
                '--turn': `${turn}deg`,
              } as CSSProperties
            }
          >
            <Motif tone={tone} />
          </div>
        ))}
      </div>
    </div>
  );
}

function GardenFrame() {
  const width = gardenColumn(useSideRoom());
  if (!width) return null;
  return (
    <div aria-hidden className="bloom-garden">
      <Side width={width} bits={LEFT} />
      <Side width={width} bits={RIGHT} right />
    </div>
  );
}

/** Pieces that fall or twinkle over the background; bloom.css draws them. */
const DRIFT = 14;

/**
 * Garden decoration for themes that declare `garden` (Bloom): flowers in the free side margins
 * (still at lite and off, swaying at full), and drifting petals or sparkles at full only.
 * Decoration only: hidden from screen readers, never takes a click, sits behind the content.
 */
export function ThemeDecor() {
  const theme = useActiveTheme();
  const fx = useFxLevel();
  if (!theme.garden) return null;
  return (
    <>
      <GardenFrame />
      {fx === 'full' && (
        <div aria-hidden className="omni-ambient bloom-drift" data-drift={theme.garden}>
          {Array.from({ length: DRIFT }, (_, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
      )}
    </>
  );
}
