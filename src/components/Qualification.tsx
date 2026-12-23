import type { CSSProperties } from 'react';
import { getQualifications } from '@/lib/content';

export default async function Qualification() {
  const { education, work } = await getQualifications();
  const columns = [
    { title: 'Formation', icon: 'uil-graduation-cap', side: 'left', entries: education },
    { title: 'Expérience', icon: 'uil-briefcase-alt', side: 'right', entries: work },
  ].filter(({ entries }) => entries.length > 0); // a column with every entry hidden is left out
  if (!columns.length) return null;

  return (
    <section className="section" id="parcours" aria-labelledby="t-parcours">
      <div className="wrap">
        <div className="head" data-reveal>
          <span className="kicker">Chronologie</span>
          <h2 id="t-parcours">Parcours</h2>
        </div>
        <div className="path">
          {columns.map(({ title, icon, side, entries }) => (
            <div key={title}>
              <h3>
                <i className={`uil ${icon}`} aria-hidden="true" />
                {title}
              </h3>
              <ol className="tl" data-line>
                {entries.map((entry, i) => (
                  <li key={entry.id} data-reveal={side} style={{ '--d': i } as CSSProperties}>
                    <h4>{entry.title}</h4>
                    {entry.subtitle && <p>{entry.subtitle}</p>}
                    {entry.date && (
                      <span className="date">
                        <i className="uil uil-calendar-alt" aria-hidden="true" />
                        {entry.date}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
