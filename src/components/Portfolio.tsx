import type { CSSProperties } from 'react';
import { getPortfolioProjects } from '@/lib/content';

// The schema's default image is a portrait: it means "no screenshot yet".
const DEFAULT_IMAGE = '/img/about.jpg';
const HUES = [145, 222, 265, 18];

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

export default async function Portfolio() {
  const projects = await getPortfolioProjects();
  if (!projects.length) return null;

  return (
    <section className="section wrap" id="projets" aria-labelledby="t-projets">
      <div className="head">
        <h2 id="t-projets">Projets</h2>
        <p>Mes travaux récents : code, démo et site en ligne quand ils existent.</p>
      </div>
      <div className="grid two">
        {projects.map((project, i) => (
          <article className="card project" key={project.id}>
            {project.image && project.image !== DEFAULT_IMAGE ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="cover" src={project.image} alt={`Aperçu de ${project.title}`} loading="lazy" />
            ) : (
              <div className="cover" style={{ '--h': HUES[i % HUES.length] } as CSSProperties}>
                <i className={`uil ${coverIcon(project.title)}`} aria-hidden="true" />
              </div>
            )}
            <div className="project-body">
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <ul className="tags">
                {project.stack
                  .split(',')
                  .map((tag) => tag.trim())
                  .filter(Boolean)
                  .map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
              </ul>
              {links(project).length > 0 && (
                <div className="project-links">
                  {links(project).map(({ href, label, verb, icon }) => (
                    <a
                      key={label}
                      className="btn ghost"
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
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
