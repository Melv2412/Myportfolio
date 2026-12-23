'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Project cards: a grid on wide screens, a perspective carousel on phones.
 * While scrolling, each card gets its distance from the centre (--off, --abs), which the CSS turns into depth.
 */
export default function ProjectTrack({ titles, children }: { titles: string[]; children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const flow = () => {
      frame = 0;
      const cards = [...el.children] as HTMLElement[];
      const middle = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let bestDistance = Infinity;
      cards.forEach((card, i) => {
        const off = (card.offsetLeft + card.offsetWidth / 2 - middle) / card.offsetWidth;
        if (!reduce) {
          card.style.setProperty('--off', Math.max(-1, Math.min(1, off)).toFixed(3));
          card.style.setProperty('--abs', Math.min(1, Math.abs(off)).toFixed(3));
        }
        if (Math.abs(off) < bestDistance) {
          bestDistance = Math.abs(off);
          best = i;
        }
      });
      setCurrent(best);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(flow);
    };
    el.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    flow();
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  const go = (i: number) => {
    const card = track.current?.children[i];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    card?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <>
      <div className="track" ref={track}>
        {children}
      </div>
      {titles.length > 1 && (
        <div className="dots-nav" role="group" aria-label="Aller au projet">
          {titles.map((title, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Projet ${i + 1} : ${title}`}
              aria-current={i === current}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}
    </>
  );
}
