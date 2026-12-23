import type { CSSProperties } from 'react';
import { getPortfolioProjects } from '@/lib/content';
import ProjectTrack from './ProjectTrack';

// The schema's default image is a portrait: it means "no screenshot yet".
const DEFAULT_IMAGE = '/img/about.jpg';
const HUES = [230, 145, 265, 18];

function coverIcon(title: string) {
  if (/commerce|market/i.test(title)) return 'uil-shopping-cart';
  if (/e-learning/i.test(title)) return 'uil-book-open';
  if (/labyrinthe/i.test(title)) return 'uil-sitemap';
  return 'uil-brackets-curly';
}

type Project = Awaited<ReturnType<typeof getPortfolioProjects>>[number];

/** Only the links that were filled in the admin are shown. */
function links(project: Project) {
  return [
    { href: project.liveUrl, label: 'Voir le site', verb: 'Voir le site', icon: 'uil-external-link-alt' },
    { href: project.videoUrl, label: 'Voir la démo', verb: 'Voir la vidéo de démo', icon: 'uil-play-circle' },
    { href: project.link, label: 'Voir le code', verb: 'Voir le code', icon: 'uil-github-alt' },
  ].filter((link) => /^https?:\/\//i.test(link.href));
}

function Cover({ project, hue }: { project: Project; hue: number }) {
  if (project.image && project.image !== DEFAULT_IMAGE) {
    // Uploaded screenshots are served by our own route; next/image adds nothing for them.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={project.image} alt={`Aperçu de ${project.title}`} loading="lazy" />;
  }
  return (
    <div className="gen" style={{ '--h': hue } as CSSProperties}>
      <i className={`uil ${coverIcon(project.title)}`} aria-hidden="true" />
      <span aria-hidden="true">{project.title.split(' - ')[0]}</span>
    </div>
  );
}

function Tags({ stack }: { stack: string }) {
  const tags = stack
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
  if (!tags.length) return null;
  return (
    <ul className="tags">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  );
}

function Links({ project, small }: { project: Project; small?: boolean }) {
  const list = links(project);
  if (!list.length) return null;
  return (
    <div className="links">
      {list.map(({ href, label, verb, icon }, i) => (
        <a
          key={label}
          className={`btn${small || i > 0 ? ' ghost' : ''} small`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${verb} de ${project.title} (nouvel onglet)`}
        >
          <i className={`uil ${icon}`} aria-hidden="true" />
          {label}
        </a>
      ))}
    </div>
  );
}

export default async function Portfolio() {
  const projects = await getPortfolioProjects();
  if (!projects.length) return null;

  // The project marked in the admin is shown large; without one, the first project is.
  const featured = projects.find((project) => project.featured) ?? projects[0];
  const others = projects.filter((project) => project !== featured);

  return (
    <section className="section" id="projets" aria-labelledby="t-projets">
      <div className="wrap">
        <div className="head" data-reveal>
          <span className="kicker">Portfolio</span>
          <h2 id="t-projets">Projets</h2>
          <p>Mes travaux récents : code, démo et site en ligne quand ils existent.</p>
        </div>

        <article className="featured">
          <div className="device" data-reveal="left">
            <div className="screen" data-tilt="soft">
              <div className="dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="shot">
                <Cover project={featured} hue={HUES[0]} />
              </div>
              <span className="pill" aria-hidden="true">
                <i className="uil uil-star" />
                Mis en avant
              </span>
            </div>
          </div>
          <div data-reveal="right">
            <span className="kicker">Projet phare</span>
            <h3>{featured.title}</h3>
            <p>{featured.description}</p>
            <Tags stack={featured.stack} />
            <Links project={featured} />
          </div>
        </article>

        {others.length > 0 && (
          <ProjectTrack titles={others.map((project) => project.title)}>
            {others.map((project, i) => (
              <article
                className="proj"
                key={project.id}
                data-tilt=""
                data-reveal=""
                style={{ '--d': i % 3 } as CSSProperties}
              >
                <div className="cover">
                  <Cover project={project} hue={HUES[(i + 1) % HUES.length]} />
                </div>
                <div className="body">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <Tags stack={project.stack} />
                  <Links project={project} small />
                </div>
                <span className="glare" aria-hidden="true" />
              </article>
            ))}
          </ProjectTrack>
        )}
      </div>
    </section>
  );
}
