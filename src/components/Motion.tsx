'use client';

import { useEffect } from 'react';

/**
 * Page motion, driven by attributes set on server-rendered markup:
 * - data-reveal (""/"left"/"right"): 3D entrance when scrolled into view
 * - data-line: the timeline line grows when seen
 * - data-count on a number: counts up when the stats appear
 * - data-tilt (""/"soft"): card tilts towards the pointer, with a glare
 * - data-rig inside data-stage: the hero scene follows the pointer
 * - .magnet: buttons pulled slightly towards the pointer
 * The `js` class on <html> (set before paint in the layout) hides what waits for an entrance.
 */
export default function Motion() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
    const cleanups: (() => void)[] = [];
    const listen = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement,
      type: K,
      handler: (e: HTMLElementEventMap[K]) => void
    ) => {
      el.addEventListener(type, handler);
      cleanups.push(() => el.removeEventListener(type, handler));
    };

    // Entrances. Once in, the element gives its transform back to its own rules (tilt, carousel).
    const timers: number[] = [];
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.classList.add('in');
          reveal.unobserve(el);
          if (!el.hasAttribute('data-reveal')) return;
          const delay = Number(getComputedStyle(el).getPropertyValue('--d')) || 0;
          timers.push(
            window.setTimeout(() => {
              el.removeAttribute('data-reveal');
              el.classList.remove('in');
            }, 900 + delay * 90)
          );
        }),
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );
    all('[data-reveal], [data-line]').forEach((el) => reveal.observe(el));

    // Stats flip in, then count up to their value (the text keeps its suffix, e.g. "15+").
    const stats = document.querySelector<HTMLElement>('[data-stats]');
    const frames: number[] = [];
    const statsObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        statsObserver.disconnect();
        all('.stat').forEach((stat) => stat.classList.add('in'));
        if (reduce) return;
        all('[data-count]').forEach((el) => {
          const target = Number(el.dataset.count);
          const suffix = el.dataset.suffix ?? '';
          const start = performance.now();
          const step = (now: number) => {
            const p = Math.min(1, (now - start) / 1100);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
            if (p < 1) frames.push(requestAnimationFrame(step));
          };
          frames.push(requestAnimationFrame(step));
        });
      },
      { threshold: 0.4 }
    );
    if (stats) statsObserver.observe(stats);

    if (!reduce && fine) {
      const stage = document.querySelector<HTMLElement>('[data-stage]');
      const rig = stage?.querySelector<HTMLElement>('[data-rig]');
      if (stage && rig) {
        listen(stage.closest('section') ?? stage, 'pointermove', (e) => {
          const r = (stage.closest('section') ?? stage).getBoundingClientRect();
          rig.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 20 + 'deg');
          rig.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -14 + 'deg');
        });
        listen(stage.closest('section') ?? stage, 'pointerleave', () => {
          rig.style.setProperty('--rx', '0deg');
          rig.style.setProperty('--ry', '0deg');
        });
      }

      all('[data-tilt]').forEach((el) => {
        const max = el.dataset.tilt === 'soft' ? 6 : 8;
        listen(el, 'pointermove', (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          el.style.setProperty('--ry', (x - 0.5) * 2 * max + 'deg');
          el.style.setProperty('--rx', (0.5 - y) * 2 * max + 'deg');
          el.style.setProperty('--gx', x * 100 + '%');
          el.style.setProperty('--gy', y * 100 + '%');
        });
        listen(el, 'pointerleave', () => {
          el.style.removeProperty('--rx');
          el.style.removeProperty('--ry');
        });
      });

      all('.magnet').forEach((el) => {
        listen(el, 'pointermove', (e) => {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--mx', (e.clientX - r.left - r.width / 2) * 0.25 + 'px');
          el.style.setProperty('--my', (e.clientY - r.top - r.height / 2) * 0.35 + 'px');
        });
        listen(el, 'pointerleave', () => {
          el.style.removeProperty('--mx');
          el.style.removeProperty('--my');
        });
      });
    }

    return () => {
      reveal.disconnect();
      statsObserver.disconnect();
      timers.forEach(clearTimeout);
      frames.forEach(cancelAnimationFrame);
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return null;
}
