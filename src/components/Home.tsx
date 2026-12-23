import Image from 'next/image';
import { CURRENT_STATUS, getAboutInfo, getProfile } from '@/lib/content';

export default async function Home() {
  const [profile, about] = await Promise.all([getProfile(), getAboutInfo()]);
  if (!profile) return null;

  return (
    <section className="section wrap" id="accueil" aria-labelledby="t-accueil">
      <div className="hero">
        <div>
          <p className="status">
            <i className="uil uil-graduation-cap" aria-hidden="true" />
            {CURRENT_STATUS}
          </p>
          <h1 id="t-accueil">{profile.title}</h1>
          <p className="role">{profile.subtitle}</p>
          <p className="lead">{profile.description}</p>
          <div className="actions">
            <a className="btn" href="#projets">
              Voir mes projets
            </a>
            {profile.cvUrl && (
              <a className="btn ghost" href={profile.cvUrl} download>
                <i className="uil uil-download-alt" aria-hidden="true" />
                Télécharger le CV
              </a>
            )}
          </div>
          <div className="socials">
            {profile.github && (
              <a className="btn ghost" href={profile.github} target="_blank" rel="noopener noreferrer">
                <i className="uil uil-github-alt" aria-hidden="true" />
                GitHub
              </a>
            )}
            {profile.linkedin && (
              <a className="btn ghost" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                <i className="uil uil-linkedin-alt" aria-hidden="true" />
                LinkedIn
              </a>
            )}
          </div>
        </div>
        <Image
          className="portrait"
          src="/img/portrait-melvin.webp"
          alt="Portrait de M'BO Melvin"
          width={660}
          height={998}
          sizes="(max-width: 860px) 240px, 352px"
          preload
        />
      </div>

      {about && (
        <dl className="stats">
          <div>
            <dt>années d&apos;expérience</dt>
            <dd>{about.yearsExp}</dd>
          </div>
          <div>
            <dt>projets réalisés</dt>
            <dd>{about.projectsCount}</dd>
          </div>
          <div>
            <dt>certifications</dt>
            <dd>{about.certifications}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
