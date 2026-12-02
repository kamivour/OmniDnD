import { useEffect, useState, type CSSProperties } from 'react';
import { useLocation } from 'react-router';
import { useActiveTheme, useFxLevel } from '../../hooks/useTheme';
import type { ThemeId } from '../../../theme/themes';
import { frameColumn, MAX_COLUMN, type Bit, type FrameArt } from './frame';
import { FRAMES } from './frames';

/** Tiles enough spine to cover a tall window. */
const SPINE_PX = 2000;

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

function Piece({
  bit,
  left,
  top,
  scale,
  index,
  ground,
}: {
  bit: Bit;
  left: number;
  top?: string;
  scale: number;
  index: number;
  ground?: boolean;
}) {
  const { Motif, tone, size, turn, ratio = 1, hang } = bit;
  const height = size * scale;
  const width = height * ratio;
  return (
    <div
      className={[
        'omni-frame-bit',
        ground && 'omni-frame-bit-ground',
        hang && 'omni-frame-bit-hang',
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        {
          top,
          left: left - width / 2,
          width,
          height,
          '--i': index,
          '--turn': `${turn}deg`,
        } as CSSProperties
      }
    >
      <Motif tone={tone} />
    </div>
  );
}

function Side({ art, width, right }: { art: FrameArt; width: number; right?: boolean }) {
  const scale = Math.max(0.7, width / MAX_COLUMN);
  const spine = art.spines?.[0];
  const center = spine ? width * (spine.at ?? 0.3) + spine.width / 2 : width / 2;
  const bits = right ? art.right : art.left;
  return (
    <div
      className={right ? 'omni-frame-side omni-frame-side-right' : 'omni-frame-side'}
      style={{ width }}
    >
      {art.spines?.map(({ Motif, width: w, height: h, at = 0.3, from = -24 }, s) => (
        <div key={s} className="omni-frame-spine" style={{ left: width * at, top: from }}>
          {Array.from({ length: Math.ceil(SPINE_PX / h) }, (_, i) => (
            <Motif key={i} style={{ width: w, height: h }} />
          ))}
        </div>
      ))}
      {bits.map((bit, i) => (
        <Piece
          key={i}
          bit={bit}
          left={center + bit.dx * scale}
          top={`${bit.top}%`}
          scale={scale}
          index={i + (right ? 7 : 0)}
        />
      ))}
      {art.ground && (
        <div className="omni-frame-ground">
          {Array.from({ length: Math.ceil(width / art.ground.tile.width) }, (_, i) => {
            const { Motif, width: w, height: h } = art.ground!.tile;
            return <Motif key={i} style={{ width: w, height: h }} />;
          })}
          {art.ground.bits.map((bit, i) => (
            <Piece
              key={i}
              bit={bit}
              left={8 + i * width * 0.45 + bit.size / 2 + bit.dx}
              scale={1}
              index={i + 3}
              ground
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SideFrame({ art }: { art: FrameArt }) {
  const width = frameColumn(useSideRoom());
  if (!width) return null;
  return (
    <div aria-hidden className="omni-frame">
      <Side art={art} width={width} />
      <Side art={art} width={width} right />
    </div>
  );
}

/** Pieces that fall, rise or twinkle over the background; the theme's CSS draws them. */
const DRIFT = 14;

/**
 * Theme decoration: art in the free side margins for themes with a frame (still at lite and
 * off, moving at full), and drifting pieces for themes that declare `drift`, at full only.
 * Decoration only: hidden from screen readers, never takes a click, sits behind the content.
 */
export function ThemeDecor() {
  const theme = useActiveTheme();
  const fx = useFxLevel();
  const art = FRAMES[theme.id as ThemeId];
  return (
    <>
      {art && <SideFrame key={theme.id} art={art} />}
      {fx === 'full' && theme.drift && (
        <div aria-hidden className="omni-ambient omni-drift" data-drift={theme.drift}>
          {Array.from({ length: DRIFT }, (_, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
      )}
    </>
  );
}
