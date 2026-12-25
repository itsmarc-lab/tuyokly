// Animates the horizontal slider and vertical reel to the selected entry.
import { useEffect, useState } from 'react';
import { COLORS, textOn } from './lib';
import Pointer from './Pointer';

const PAD = 4; // cards kept before the first position so the window stays full

// Used by both the horizontal slider and the vertical slot reel.
export default function Strip({ entries, spin, vertical, slider, seconds }) {
  const [pos, setPos] = useState(0);
  const [animate, setAnimate] = useState(false);
  const n = entries.length;
  const size = vertical ? 100 : slider ? 220 : 180;

  useEffect(() => {
    if (!spin) return;
    setAnimate(false);
    setPos(p => p % n);
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        setAnimate(true);
        setPos(Math.ceil(Math.max(15, seconds * 7) / n) * n + spin.index);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [spin?.id]);

  const current = spin ? pos : n ? pos % n : 0;
  const offset = -((current + PAD) * size + size / 2);

  return (
    <div className={`strip-frame ${vertical ? 'slot-frame' : ''} ${slider ? 'slider-frame' : ''}`}>
      <div className={`strip ${vertical ? 'vertical' : 'horizontal'} ${slider ? 'slider' : ''}`}>
        <div className="strip-viewport">
          <div className="track" style={{
            transform: vertical ? `translateY(${offset}px)` : `translateX(${offset}px)`,
            transition: animate && spin ? undefined : 'none'
          }}>
            {n > 0 && Array.from({ length: current + PAD * 2 + n + 4 }, (_, k) => {
              const i = (((k - PAD) % n) + n) % n;
              return (
                <div key={k} className="card" style={{ background: COLORS[i % 4], color: textOn(i) }}>
                  {entries[i].name}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {slider && <div className="strip-marker slider-marker"><Pointer /></div>}
      {vertical && <>
        <div className="strip-marker slot-marker-left"><Pointer /></div>
        <div className="strip-marker slot-marker-right"><Pointer /></div>
      </>}
    </div>
  );
}
