import type { CSSProperties } from 'react';
import Image from 'next/image';
import { CURRENT_STATUS, getAboutInfo, getProfile, getQualifications, getSkillGroups } from '@/lib/content';

/** "3+" → counts up to 3 and keeps "+"; text that does not start with a number is shown as is. */
function countProps(value: string) {
  const match = /^(\d+)(.*)$/.exec(value.trim());
  return match ? { 'data-count': match[1], 'data-suffix': match[2] } : {};
}

const ORBIT_SIZE = 6;

export default async function Home() {
  const [profile, about, { education }, groups] = await Promise.all([
    getProfile(),
    getAboutInfo(),
    getQualifications(),
    getSkillGroups(),
  ]);
  if (!profile) return null;

  // Technologies circling the portrait: short names taken from the skills, one per group in turn.
  const names = groups.map((group) => group.items.map((item) => item.name).filter((name) => name.length <= 10));
  const orbit: string[] = [];
  for (let i = 0; orbit.length < ORBIT_SIZE && names.some((list) => i < list.length); i++) {
    for (const list of names) if (list[i] && orbit.length < ORBIT_SIZE) orbit.push(list[i]);
  }

  const words = profile.title.split(/\s+/).filter(Boolean);
  const stats = about
    ? [
        { icon: 'uil-calendar-alt', value: about.yearsExp, label: "années d'expérience" },
        { icon: 'uil-layer-group', value: about.projectsCount, label: 'projets réalisés' },
        { icon: 'uil-award', value: about.certifications, label: 'certifications' },
      ].filter((stat) => stat.value)
    : [];

  return (
    <section className="hero" id="accueil" aria-labelledby="t-accueil">
      <div className="wrap hero-grid">
        <div>
          <p className="status">
            <b aria-hidden="true" />
            {CURRENT_STATUS}
          </p>
          <h1 id="t-accueil">
            {words.map((word, i) => (
              <span key={i}>
                <span className="w" style={{ '--i': i } as CSSProperties}>
                  {word}
                </span>
                {i < words.length - 1 && ' '}
              </span>
            ))}
          </h1>
          <p className="role">{profile.subtitle}</p>
          <p className="lead">{profile.description}</p>
          <div className="actions">
            <a className="btn magnet" href="#projets">
              <i className="uil uil-folder-open" aria-hidden="true" />
              Voir mes projets
            </a>
            {profile.cvUrl && (
              <a className="btn ghost magnet" href={profile.cvUrl} download>
                <i className="uil uil-file-download-alt" aria-hidden="true" />
                Télécharger le CV
              </a>
            )}
          </div>
          <div className="socials">
            {profile.github && (
              <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (nouvel onglet)">
                <i className="uil uil-github-alt" aria-hidden="true" />
              </a>
            )}
            {profile.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (nouvel onglet)">
                <i className="uil uil-linkedin-alt" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div className="stage" data-stage>
          <div className="rig" data-rig>
            <div className="floor" aria-hidden="true" />
            <div className="halo" aria-hidden="true" />
            <div className="ring" aria-hidden="true" />
            {orbit.length > 0 && (
              <div className="orbit" aria-hidden="true">
                <div className="spin">
                  {orbit.map((name, k) => (
                    <span className="chip" key={k} style={{ '--k': k, '--n': orbit.length } as CSSProperties}>
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <Image
              className="portrait"
              src="/img/portrait-melvin.webp"
              alt="Portrait de M'BO Melvin"
              width={660}
              height={998}
              sizes="(max-width: 860px) 240px, 352px"
              preload
            />
            {education[0] && (
              <div className="float f1" aria-hidden="true">
                <div>
                  <i className="uil uil-graduation-cap" />
                  <span>
                    <small>Formation</small>
                    <strong>{education[0].title}</strong>
                  </span>
                </div>
              </div>
            )}
            {about?.projectsCount && (
              <div className="float f2" aria-hidden="true">
                <div>
                  <i className="uil uil-layers" />
                  <span>
                    <small>Projets réalisés</small>
                    <strong>{about.projectsCount}</strong>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {stats.length > 0 && (
        <div className="wrap">
          <ul className="stats" data-stats>
            {stats.map((stat, i) => (
              <li className="stat" key={stat.label} style={{ '--i': i } as CSSProperties}>
                <i className={`uil ${stat.icon}`} aria-hidden="true" />
                <p>
                  <b {...countProps(stat.value)}>{stat.value}</b>
                  <span>{stat.label}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
