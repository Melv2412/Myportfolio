import type { CSSProperties } from 'react';
import { getSkillGroups } from '@/lib/content';

export default async function Skills() {
  const groups = await getSkillGroups();
  if (!groups.length) return null;

  return (
    <section className="section" id="competences" aria-labelledby="t-competences">
      <div className="wrap">
        <div className="head" data-reveal>
          <span className="kicker">Savoir-faire</span>
          <h2 id="t-competences">Compétences</h2>
          <p>Les technologies et outils que j&apos;utilise.</p>
        </div>
        <div className="bento">
          {groups.map((group, i) => (
            <article className="skill" key={group.id} data-tilt="" data-reveal="" style={{ '--d': i } as CSSProperties}>
              <span className="ic">
                <i className={`uil ${group.icon}`} aria-hidden="true" />
              </span>
              <h3>{group.title}</h3>
              {group.subtitle && <p>{group.subtitle}</p>}
              {group.items.length > 0 && (
                <ul className="tags">
                  {group.items.map((item) => (
                    <li key={item.id}>{item.name}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
