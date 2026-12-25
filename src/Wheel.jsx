// Draws wheel slices and animates the selection and pointer ticks.
import { useEffect, useRef, useState } from 'react';
import { COLORS, colorIndex, textOn, short } from './lib';
import Pointer from './Pointer';

const point = deg => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return `${200 + 195 * Math.cos(rad)} ${200 + 195 * Math.sin(rad)}`;
};

export default function Wheel({ entries, spin, seconds, onTick }) {
  const pointer = useRef(null);
  const wheel = useRef(null);
  const [rotation, setRotation] = useState(0);
  const n = entries.length;
  const slice = 360 / (n || 1);

  useEffect(() => {
    if (!spin) return;
    const target = 360 - (spin.index * slice + slice / 2);
    setRotation(r => r + 360 * Math.max(3, Math.round(seconds)) + ((target - (r % 360) + 360) % 360));
  }, [spin?.id]);

  useEffect(() => {
    if (!spin || n < 2) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const angle = () => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(wheel.current).transform);
      return Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
    };
    let previousAngle = angle();
    let position = (previousAngle + 360) % 360;
    let lastFlickTime = -Infinity;
    let flickDuration = 45;
    let previousFrameTime;
    let flick;
    let frame;

    function updatePointer(time) {
      const currentAngle = angle();
      const delta = ((currentAngle - previousAngle + 540) % 360) - 180;
      const elapsed = previousFrameTime === undefined ? 0 : time - previousFrameTime;
      previousAngle = currentAngle;
      previousFrameTime = time;
      if (delta > 0) {
        const nextPosition = position + delta;
        if (Math.floor(nextPosition / slice) > Math.floor(position / slice) &&
            time - lastFlickTime >= flickDuration) {
          lastFlickTime = time;
          flickDuration = Math.max(45, Math.min(140, elapsed > 0 ? slice * elapsed / delta * 0.8 : 45));
          if (!reducedMotion) {
            flick?.cancel();
            flick = pointer.current.animate(
              [{ rotate: '0deg' }, { rotate: '-28deg', offset: 0.35 }, { rotate: '0deg' }],
              { duration: flickDuration }
            );
          }
          onTick?.();
        }
        position = nextPosition;
      } else if (delta < 0) {
        position = (currentAngle + 360) % 360;
      }
      frame = requestAnimationFrame(updatePointer);
    }

    frame = requestAnimationFrame(updatePointer);
    return () => {
      cancelAnimationFrame(frame);
      flick?.cancel();
    };
  }, [spin?.id]);

  const fontSize = n <= 8 ? 18 : n <= 16 ? 14 : n <= 30 ? 11 : 8;

  return (
    <div className="wheel">
      <div className="pointer" ref={pointer} aria-hidden="true">
        <Pointer />
      </div>
      <svg ref={wheel} viewBox="0 0 400 400" role="img" aria-label={`Wheel with ${n} entries`}
        style={{ transform: `rotate(${rotation}deg)`, transition: spin ? undefined : 'none' }}>
        {n < 2 && <circle cx="200" cy="200" r="195" fill={COLORS[0]} />}
        {entries.map((e, i) => (
          <g key={e.id}>
            {n > 1 && <path fill={COLORS[colorIndex(i, n)]}
              d={`M200 200 L${point(i * slice)} A195 195 0 ${slice > 180 ? 1 : 0} 1 ${point((i + 1) * slice)}Z`} />}
            <text x="375" y="200" textAnchor="end" dominantBaseline="middle"
              fontSize={fontSize} fill={textOn(colorIndex(i, n))}
              transform={`rotate(${i * slice + slice / 2 - 90} 200 200)`}>
              {short(e.name, n > 24 ? 12 : 16)}
            </text>
          </g>
        ))}
        <circle cx="200" cy="200" r="24" fill="#F8F5FF" />
      </svg>
    </div>
  );
}
