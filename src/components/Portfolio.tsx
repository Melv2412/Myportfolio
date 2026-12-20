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

export default async function Portfolio() {
  const projects = await getPortfolioProjects();
  if (!projects.length) return null;

  return (
    <section className="section wrap" id="projets" aria-labelledby="t-projets">
      <div className="head">
        <h2 id="t-projets">Projets</h2>
        <p>Mes travaux récents, avec leur code sur GitHub.</p>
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
              {project.link && (
                <a
                  className="btn ghost"
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Voir le code de ${project.title}`}
                >
                  Voir le code
                  <i className="uil uil-arrow-up-right" aria-hidden="true" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
