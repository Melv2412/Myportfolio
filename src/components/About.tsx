import { getAboutInfo, getProfile } from '@/lib/content';

export default async function About() {
  const [about, profile] = await Promise.all([getAboutInfo(), getProfile()]);
  if (!about) return null;

  return (
    <section className="section" id="a-propos" aria-labelledby="t-apropos">
      <div className="wrap about">
        {about.imageUrl && (
          <div className="frame" data-reveal="left">
            <div className="card3d" data-tilt="soft">
              <span className="plane two" aria-hidden="true" />
              <span className="plane" aria-hidden="true" />
              {/* Path is free text from the admin, so next/image's host allowlist would not fit. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={about.imageUrl} alt="" loading="lazy" />
              {profile?.location && (
                <span className="badge3d">
                  <i className="uil uil-map-marker" aria-hidden="true" />
                  {profile.location}
                </span>
              )}
            </div>
          </div>
        )}
        <div className="about-text">
          <div className="head" data-reveal>
            <span className="kicker">Qui suis-je</span>
            <h2 id="t-apropos">À propos</h2>
          </div>
          <p data-reveal style={{ '--d': 1 } as React.CSSProperties}>
            {about.description}
          </p>
          <div className="actions" data-reveal style={{ '--d': 2 } as React.CSSProperties}>
            <a className="btn magnet" href="#contact">
              Me contacter
            </a>
            <a className="btn ghost magnet" href="#parcours">
              Mon parcours
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
